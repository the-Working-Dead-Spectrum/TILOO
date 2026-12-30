import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  AuthProviderRepository,
  AuthProvider,
  CreateAuthProviderInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAuthProviderRepository implements AuthProviderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string): Promise<AuthProvider[]> {
    const records = await this.prisma.authProvider.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.mapToDomain(r));
  }

  async findByProviderAndUid(provider: string, providerUid: string): Promise<AuthProvider | null> {
    // NOTE: no unique constraint on (provider, providerUid) in the schema,
    // so findFirst is used instead of findUnique.
    const record = await this.prisma.authProvider.findFirst({
      where: { provider, providerUid },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateAuthProviderInput): Promise<AuthProvider> {
    const record = await this.prisma.authProvider.create({
      data: {
        userId: data.userId,
        provider: data.provider,
        providerUid: data.providerUid,
        email: data.email,
      },
    });
    return this.mapToDomain(record);
  }

  async remove(userId: string, provider: string): Promise<void> {
    await this.prisma.authProvider.deleteMany({ where: { userId, provider } });
  }

  private mapToDomain(record: any): AuthProvider {
    return {
      id: record.id,
      userId: record.userId,
      provider: record.provider,
      providerUid: record.providerUid,
      email: record.email,
      linkedAt: record.linkedAt,
      createdAt: record.createdAt,
    };
  }
}
