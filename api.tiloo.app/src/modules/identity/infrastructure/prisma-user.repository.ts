import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  UserRepository,
  User,
  CreateUserInput,
  UpdateUserInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaUserRepository extends BaseRepository implements UserRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'users');
  }

  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    const record = await this.findUnique({ where: { firebase_uid: firebaseUid } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.findUnique({ where: { email } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateUserInput): Promise<User> {
    const record = await BaseRepository.prototype.create.call(this, {
      data: {
        firebase_uid: data.firebaseUid,
        email: data.email,
        email_verified: data.emailVerified ?? false,
        family_id: data.familyId,
        status: 'active',
        mfa_enabled: false,
      } as any,
    });
    return this.mapToDomain(record);
  }

  async createWithFamily(data: CreateUserInput): Promise<User> {
    const familyResult = await this.createFamily();
    const record = await BaseRepository.prototype.create.call(this, {
      data: {
        firebase_uid: data.firebaseUid,
        email: data.email,
        email_verified: data.emailVerified ?? false,
        family_id: familyResult.id,
        status: 'active',
        mfa_enabled: false,
      } as any,
    });
    return this.mapToDomain(record);
  }

  private async createFamily(): Promise<{ id: string }> {
    const result = await this.pool.query(
      `INSERT INTO family DEFAULT VALUES RETURNING id`
    );
    return result.rows[0];
  }

  async linkFirebaseUid(id: string, firebaseUid: string): Promise<User> {
    const record = await BaseRepository.prototype.update.call(this, {
      where: { id },
      data: {
        firebase_uid: firebaseUid,
      } as any,
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateUserInput }): Promise<User> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    await this.update({ where: { id }, data: {} });
  }

  async resetFailedAttempts(id: string): Promise<void> {
    await this.update({ where: { id }, data: {} });
  }

  private mapToDomain(record: any): User {
    return {
      id: record.id,
      firebaseUid: record.firebase_uid,
      email: record.email,
      emailVerified: record.email_verified,
      phoneNumber: record.phone_number,
      displayName: record.display_name,
      photoUrl: record.photo_url,
      status: record.status,
      mfaEnabled: record.mfa_enabled,
      mfaSecret: record.mfa_secret,
      mfaType: record.mfa_type,
      familyId: record.family_id,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
      deletedAt: record.deleted_at,
    };
  }
}
