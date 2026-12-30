import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  UserRepository,
  User,
  CreateUserInput,
  UpdateUserInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    const records = await this.prisma.guardian.findMany({
      where: {
        OR: [{ firebaseUid }, { legacyFirebaseUid: firebaseUid }],
      },
      include: { family: { select: { isSuspended: true } } },
      take: 2,
    });
    if (records.length > 1) {
      throw new ConflictException('Firebase UID is linked to multiple users');
    }
    const record = records[0];
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.guardian.findFirst({ where: { email } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.guardian.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateUserInput): Promise<User> {
    return this.prisma.$transaction((tx) => this.createInTransaction(tx, data, false));
  }

  async createWithFamily(data: CreateUserInput): Promise<User> {
    return this.prisma.$transaction((tx) => this.createInTransaction(tx, data, true));
  }

  private async createInTransaction(
    tx: Prisma.TransactionClient,
    data: CreateUserInput,
    forceNewFamily: boolean,
  ): Promise<User> {
    let familyId = data.familyId;
    if (forceNewFamily || !familyId) {
      familyId = randomUUID();
      await tx.$executeRaw`SELECT set_config('app.family_id', ${familyId}, true)`;
      await tx.family.create({ data: { id: familyId } });
    }

    const record = await tx.guardian.create({
      data: {
        email: data.email,
        firebaseUid: data.firebaseUid ?? null,
        legacyFirebaseUid: data.firebaseUid ?? null,
        emailVerified: data.emailVerified ?? false,
        familyId,
        status: data.status ?? 'active',
        accountType: data.accountType ?? 'parent',
      },
    });
    return this.mapToDomain(record);
  }

  async linkFirebaseUid(id: string, firebaseUid: string): Promise<User> {
    const record = await this.prisma.guardian.update({
      where: { id },
      data: { firebaseUid, legacyFirebaseUid: firebaseUid },
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateUserInput }): Promise<User> {
    const updateData: Record<string, any> = {};
    if (args.data.firebaseUid !== undefined) {
      updateData.firebaseUid = args.data.firebaseUid;
      updateData.legacyFirebaseUid = args.data.firebaseUid;
    }
    if (args.data.email !== undefined) updateData.email = args.data.email;
    if (args.data.emailVerified !== undefined) updateData.emailVerified = args.data.emailVerified;
    if (args.data.status !== undefined) updateData.status = args.data.status;
    if (args.data.accountType !== undefined) updateData.accountType = args.data.accountType;
    if (args.data.mfaEnabled !== undefined) updateData.mfaEnabled = args.data.mfaEnabled;
    if (args.data.mfaSecret !== undefined) updateData.mfaSecret = args.data.mfaSecret;
    if (args.data.mfaType !== undefined) updateData.mfaType = args.data.mfaType;

    const record = await this.prisma.guardian.update({
      where: { id: args.where.id },
      data: updateData,
    });
    return this.mapToDomain(record);
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    // No-op: failed-attempt tracking is not implemented in the Prisma schema.
    // Preserved as no-op for backward compatibility with the interface.
  }

  async resetFailedAttempts(id: string): Promise<void> {
    // No-op: failed-attempt tracking is not implemented in the Prisma schema.
    // Preserved as no-op for backward compatibility with the interface.
  }

  private mapToDomain(record: any): User {
    if (
      record.status !== 'pending' &&
      record.status !== 'active' &&
      record.status !== 'suspended' &&
      record.status !== 'deleted'
    ) {
      throw new Error(`Unsupported user status: ${record.status}`);
    }

    return {
      id: record.id,
      firebaseUid: record.firebaseUid ?? record.legacyFirebaseUid ?? '',
      email: record.email,
      emailVerified: record.emailVerified,
      phoneNumber: record.phoneNumber ?? undefined,
      displayName: record.displayName ?? undefined,
      photoUrl: record.photoUrl ?? undefined,
      status: record.status,
      accountType: record.accountType,
      mfaEnabled: record.mfaEnabled,
      mfaSecret: record.mfaSecret ?? undefined,
      mfaType: record.mfaType ?? undefined,
      familyId: record.familyId ?? undefined,
      familySuspended: record.family?.isSuspended === true,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      deletedAt: record.deletedAt ?? undefined,
    };
  }
}
