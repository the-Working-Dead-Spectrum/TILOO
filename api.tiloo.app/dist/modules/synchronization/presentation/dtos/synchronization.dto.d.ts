export declare class SyncEventDto {
    id: string;
    deviceId: string;
    type: string;
    occurredAt: Date;
    schemaVersion: string;
    payload: any;
    processedAt?: Date;
    createdAt: Date;
}
export declare class CreateSyncEventDto {
    deviceId: string;
    type: string;
    occurredAt: Date;
    schemaVersion?: string;
    payload: any;
}
export declare class OutboxDto {
    id: string;
    aggregateType: string;
    aggregateId: string;
    type: string;
    payload: any;
    published: boolean;
    publishedAt?: Date;
    createdAt: Date;
}
export declare class CreateOutboxDto {
    aggregateType: string;
    aggregateId: string;
    type: string;
    payload: any;
}
