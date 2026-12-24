import type { SyncEventRepository, SyncEvent, CreateSyncEventInput } from '../domain/interfaces.js';
import type { OutboxRepository, Outbox, CreateOutboxInput } from '../domain/interfaces.js';
export declare class SynchronizationService {
    private readonly syncEventRepository;
    private readonly outboxRepository;
    constructor(syncEventRepository: SyncEventRepository, outboxRepository: OutboxRepository);
    listEventsByDevice(deviceId: string): Promise<SyncEvent[]>;
    createEvent(data: CreateSyncEventInput): Promise<SyncEvent>;
    markEventProcessed(id: string): Promise<void>;
    getUnprocessedEvents(): Promise<SyncEvent[]>;
    getUnpublishedOutbox(): Promise<Outbox[]>;
    markOutboxPublished(id: string): Promise<void>;
    createOutboxEntry(data: CreateOutboxInput): Promise<Outbox>;
}
