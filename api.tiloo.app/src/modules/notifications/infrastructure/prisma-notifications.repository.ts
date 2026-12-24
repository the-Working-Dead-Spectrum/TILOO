import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { NotificationRepository, Notification, CreateNotificationInput } from '../domain/interfaces.js';
import type { PushTokenRepository, PushToken, CreatePushTokenInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaNotificationRepository extends BaseRepository implements NotificationRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'notification');
  }

  async findByGuardian(guardianId: string): Promise<Notification[]> {
    const records = await this.findMany({ where: { guardianId } });
    return records.map((r: any) => this.mapToDomain(r));
  }

  async findByDevice(deviceId: string): Promise<Notification[]> {
    const records = await this.findMany({ where: { deviceId } });
    return records.map((r: any) => this.mapToDomain(r));
  }

  async create(data: CreateNotificationInput): Promise<Notification> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async markRead(id: string): Promise<void> {
    await BaseRepository.prototype.update.call(this, { where: { id }, data: { isRead: true } });
  }

  private mapToDomain(record: any): Notification {
    return {
      id: record.id,
      guardianId: record.guardian_id,
      deviceId: record.device_id,
      type: record.type,
      title: record.title,
      body: record.body,
      isRead: record.is_read,
      createdAt: record.created_at,
    };
  }
}

@Injectable()
export class PrismaPushTokenRepository extends BaseRepository implements PushTokenRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'push_token');
  }

  async findByDevice(deviceId: string): Promise<PushToken | null> {
    const record = await this.findUnique({ where: { deviceId } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreatePushTokenInput): Promise<PushToken> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async delete(deviceId: string): Promise<void> {
    await BaseRepository.prototype.delete.call(this, { where: { deviceId } });
  }

  private mapToDomain(record: any): PushToken {
    return {
      id: record.id,
      deviceId: record.device_id,
      token: record.token,
      createdAt: record.created_at,
    };
  }
}
