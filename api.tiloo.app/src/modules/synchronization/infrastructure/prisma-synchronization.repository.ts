import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  SyncEventRepository,
  SyncEvent,
  CreateSyncEventInput,
  OutboxRepository,
  Outbox,
  CreateOutboxInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaSyncEventRepository extends BaseRepository implements SyncEventRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'sync_event');
  }

  async findByDevice(deviceId: string): Promise<SyncEvent[]> {
    return this.findMany({ where: { deviceId } });
  }

  async create(data: CreateSyncEventInput): Promise<SyncEvent> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async markProcessed(id: string): Promise<void> {
    await this.update({ where: { id }, data: { processedAt: new Date() } });
  }

  async findUnprocessed(): Promise<SyncEvent[]> {
    return this.findMany({ where: { processedAt: null } });
  }

  private mapToDomain(record: any): SyncEvent {
    return {
      id: record.id,
      deviceId: record.deviceId,
      type: record.type,
      occurredAt: record.occurredAt,
      schemaVersion: record.schemaVersion,
      payload: record.payload,
      processedAt: record.processedAt,
      createdAt: record.createdAt,
    };
  }
}

@Injectable()
export class PrismaOutboxRepository extends BaseRepository implements OutboxRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'outbox');
  }

  async findUnpublished(): Promise<Outbox[]> {
    return this.findMany({ where: { published: false } });
  }

  async markPublished(id: string): Promise<void> {
    await this.update({ where: { id }, data: { published: true, publishedAt: new Date() } });
  }

  async create(data: CreateOutboxInput): Promise<Outbox> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Outbox {
    return {
      id: record.id,
      aggregateType: record.aggregateType,
      aggregateId: record.aggregateId,
      type: record.type,
      payload: record.payload,
      published: record.published,
      publishedAt: record.publishedAt,
      createdAt: record.createdAt,
    };
  }
}
