import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  AuthProviderRepository,
  AuthProvider,
  CreateAuthProviderInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAuthProviderRepository extends BaseRepository implements AuthProviderRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'user_auth_providers');
  }

  async findByUserId(userId: string): Promise<AuthProvider[]> {
    const records = await this.findMany({ where: { user_id: userId } });
    return records.map((r: any) => this.mapToDomain(r));
  }

  async findByProviderAndUid(provider: string, providerUid: string): Promise<AuthProvider | null> {
    const record = await this.findUnique({ where: { provider, provider_uid: providerUid } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateAuthProviderInput): Promise<AuthProvider> {
    const record = await BaseRepository.prototype.create.call(this, {
      data: {
        user_id: data.userId,
        provider: data.provider,
        provider_uid: data.providerUid,
        email: data.email,
      } as any,
    });
    return this.mapToDomain(record);
  }

  async remove(userId: string, provider: string): Promise<void> {
    await this.delete({ where: { user_id: userId, provider } });
  }

  private mapToDomain(record: any): AuthProvider {
    return {
      id: record.id,
      userId: record.user_id,
      provider: record.provider,
      providerUid: record.provider_uid,
      email: record.email,
      linkedAt: record.linked_at,
      createdAt: record.created_at,
    };
  }
}
