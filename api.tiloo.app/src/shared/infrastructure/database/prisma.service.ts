import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { getDatabaseRlsContext } from './request-context.js';

type TransactionRunner = <T>(
  callback: (transaction: Prisma.TransactionClient) => Promise<T>,
) => Promise<T>;

const rawOperations = new Set([
  '$queryRaw',
  '$executeRaw',
  '$queryRawUnsafe',
  '$executeRawUnsafe',
]);

async function setTransactionContext(
  transaction: Prisma.TransactionClient,
): Promise<void> {
  const context = getDatabaseRlsContext();
  await transaction.$queryRaw`
    SELECT
      set_config('app.user_id', ${context.userId}, true),
      set_config('app.family_id', ${context.familyId}, true),
      set_config('app.firebase_uid', ${context.firebaseUid}, true),
      set_config('app.verified_email', ${context.verifiedEmail}, true),
      set_config('app.admin_access', ${context.adminAccess ? 'true' : 'false'}, true)
  `;
}

function createRlsClientProxy<T extends PrismaClient>(client: T): T {
  const transaction = client.$transaction.bind(client) as TransactionRunner;
  const runInContext = <T>(
    operation: (transaction: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> =>
    transaction(async (transactionClient) => {
      await setTransactionContext(transactionClient);
      return operation(transactionClient);
    });

  return new Proxy(client, {
    get(target, property) {
      if (property === '$transaction') {
        return (callback: unknown) => {
          if (typeof callback !== 'function') {
            throw new Error(
              'Array-form Prisma transactions are not supported with request RLS context',
            );
          }
          return runInContext((transactionClient) =>
            Promise.resolve(callback(transactionClient)),
          );
        };
      }

      if (typeof property === 'string' && rawOperations.has(property)) {
        return (...args: unknown[]) =>
          runInContext((transactionClient) => {
            const operation = Reflect.get(transactionClient, property, transactionClient);
            if (typeof operation !== 'function') {
              throw new Error(`Prisma operation ${property} is unavailable`);
            }
            return Promise.resolve(Reflect.apply(operation, transactionClient, args));
          });
      }

      const value = Reflect.get(target, property, target);
      if (
        typeof property === 'string' &&
        value !== null &&
        typeof value === 'object' &&
        typeof Reflect.get(value, 'findMany') === 'function'
      ) {
        return new Proxy(value, {
          get(delegate, operationName) {
            const operation = Reflect.get(delegate, operationName, delegate);
            if (typeof operation !== 'function') return operation;

            return (...args: unknown[]) =>
              runInContext((transactionClient) => {
                const transactionDelegate = Reflect.get(
                  transactionClient,
                  property,
                  transactionClient,
                );
                const transactionOperation = Reflect.get(
                  transactionDelegate,
                  operationName,
                  transactionDelegate,
                );
                if (typeof transactionOperation !== 'function') {
                  throw new Error(`Prisma operation ${String(operationName)} is unavailable`);
                }
                return Promise.resolve(
                  Reflect.apply(transactionOperation, transactionDelegate, args),
                );
              });
          },
        });
      }

      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    });
    return createRlsClientProxy(this);
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Database connected');
    } catch (err) {
      this.logger.error('Database connection failed', err as Error);
      throw err;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
