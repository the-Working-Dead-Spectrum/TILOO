import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { SyncEventRepository, SyncEvent, CreateSyncEventInput, OutboxRepository, Outbox, CreateOutboxInput } from '../domain/interfaces.js';
export declare class PrismaSyncEventRepository extends BaseRepository implements SyncEventRepository {
    constructor();
    findByDevice(deviceId: string): Promise<SyncEvent[]>;
    create(data: CreateSyncEventInput): Promise<SyncEvent>;
    markProcessed(id: string): Promise<void>;
    findUnprocessed(): Promise<SyncEvent[]>;
    private mapToDomain;
}
export declare class PrismaOutboxRepository extends BaseRepository implements OutboxRepository {
    constructor();
    findUnpublished(): Promise<Outbox[]>;
    markPublished(id: string): Promise<void>;
    create(data: CreateOutboxInput): Promise<Outbox>;
    private mapToDomain;
}
