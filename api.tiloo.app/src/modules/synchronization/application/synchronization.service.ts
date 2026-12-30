import { Injectable, Inject } from '@nestjs/common';
import type { SyncEventRepository, SyncEvent, CreateSyncEventInput } from '../domain/interfaces.js';
import type { OutboxRepository, Outbox, CreateOutboxInput } from '../domain/interfaces.js';

@Injectable()
export class SynchronizationService {
  constructor(
    @Inject('SyncEventRepository') private readonly syncEventRepository: SyncEventRepository,
    @Inject('OutboxRepository') private readonly outboxRepository: OutboxRepository,
  ) {}

  async listEventsByDevice(deviceId: string, familyId: string): Promise<SyncEvent[]> {
    return this.syncEventRepository.findByDevice(deviceId, familyId);
  }

  async createEvent(data: CreateSyncEventInput & { familyId?: string }): Promise<SyncEvent> {
    return this.syncEventRepository.create(data);
  }

  async markEventProcessed(id: string, familyId: string): Promise<void> {
    await this.syncEventRepository.markProcessed(id, familyId);
  }

  async getUnprocessedEvents(): Promise<SyncEvent[]> {
    return this.syncEventRepository.findUnprocessed();
  }

  async getUnpublishedOutbox(): Promise<Outbox[]> {
    return this.outboxRepository.findUnpublished();
  }

  async markOutboxPublished(id: string): Promise<void> {
    await this.outboxRepository.markPublished(id);
  }

  async createOutboxEntry(data: CreateOutboxInput): Promise<Outbox> {
    return this.outboxRepository.create(data);
  }
}
