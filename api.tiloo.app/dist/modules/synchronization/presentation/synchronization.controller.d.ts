import { SynchronizationService } from '../application/synchronization.service.js';
import { SyncEventDto, CreateSyncEventDto, OutboxDto, CreateOutboxDto } from './dtos/synchronization.dto.js';
export declare class SynchronizationController {
    private readonly synchronizationService;
    constructor(synchronizationService: SynchronizationService);
    listEvents(deviceId: string): Promise<SyncEventDto[]>;
    createEvent(dto: CreateSyncEventDto): Promise<SyncEventDto>;
    markProcessed(eventId: string): Promise<void>;
    getUnpublished(): Promise<OutboxDto[]>;
    createOutbox(dto: CreateOutboxDto): Promise<OutboxDto>;
    markPublished(outboxId: string): Promise<void>;
    private toEventDto;
    private toOutboxDto;
}
