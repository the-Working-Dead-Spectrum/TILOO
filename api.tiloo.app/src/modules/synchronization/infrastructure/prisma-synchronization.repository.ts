import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  SyncEventRepository,
  SyncEvent,
  CreateSyncEventInput,
  OutboxRepository,
  Outbox,
  CreateOutboxInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaSyncEventRepository implements SyncEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByDevice(deviceId: string, familyId?: string): Promise<SyncEvent[]> {
    const where: any = { deviceId };
    if (familyId) {
      where.device = { familyId };
    }
    const records = await this.prisma.syncEvent.findMany({ where });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateSyncEventInput & { familyId?: string }): Promise<SyncEvent> {
    // Verify the device belongs to the family before creating a sync event
    if (data.familyId) {
      const device = await this.prisma.device.findUnique({
        where: { id: data.deviceId, familyId: data.familyId },
      });
      if (!device) {
        throw new Error('Device not found or does not belong to this family');
      }
    }
    const record = await this.prisma.syncEvent.create({
      data: {
        deviceId: data.deviceId,
        type: data.type,
        occurredAt: data.occurredAt,
        schemaVersion: data.schemaVersion ?? '1',
        payload: data.payload,
      },
    });
    return this.mapToDomain(record);
  }

  async markProcessed(id: string, familyId?: string): Promise<void> {
    const where: any = { id };
    if (familyId) {
      where.device = { familyId };
    }
    await this.prisma.syncEvent.update({
      where,
      data: { processedAt: new Date() },
    });
  }

  async findUnprocessed(): Promise<SyncEvent[]> {
    const records = await this.prisma.syncEvent.findMany({
      where: { processedAt: null },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  private mapToDomain(record: any): SyncEvent {
    return {
      id: record.id,
      deviceId: record.deviceId,
      type: record.type,
      occurredAt: record.occurredAt,
      schemaVersion: record.schemaVersion,
      payload: record.payload,
      processedAt: record.processedAt ?? undefined,
      createdAt: record.createdAt,
    };
  }
}

@Injectable()
export class PrismaOutboxRepository implements OutboxRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUnpublished(): Promise<Outbox[]> {
    const records = await this.prisma.outbox.findMany({
      where: { published: false },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async markPublished(id: string): Promise<void> {
    await this.prisma.outbox.update({
      where: { id },
      data: { published: true, publishedAt: new Date() },
    });
  }

  async create(data: CreateOutboxInput): Promise<Outbox> {
    const record = await this.prisma.outbox.create({
      data: {
        aggregateType: data.aggregateType,
        aggregateId: data.aggregateId,
        type: data.type,
        payload: data.payload,
      },
    });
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
      publishedAt: record.publishedAt ?? undefined,
      createdAt: record.createdAt,
    };
  }
}
