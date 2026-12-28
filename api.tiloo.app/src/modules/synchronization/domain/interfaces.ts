export interface SyncEventRepository {
  findByDevice(deviceId: string, familyId?: string): Promise<SyncEvent[]>;
  create(data: CreateSyncEventInput & { familyId?: string }): Promise<SyncEvent>;
  markProcessed(id: string, familyId?: string): Promise<void>;
  findUnprocessed(): Promise<SyncEvent[]>;
}

export interface SyncEvent {
  id: string;
  deviceId: string;
  type: string;
  occurredAt: Date;
  schemaVersion: string;
  payload: any;
  processedAt?: Date;
  createdAt: Date;
}

export interface CreateSyncEventInput {
  deviceId: string;
  type: string;
  occurredAt: Date;
  schemaVersion?: string;
  payload: any;
}

export interface OutboxRepository {
  findUnpublished(): Promise<Outbox[]>;
  markPublished(id: string): Promise<void>;
  create(data: CreateOutboxInput): Promise<Outbox>;
}

export interface Outbox {
  id: string;
  aggregateType: string;
  aggregateId: string;
  type: string;
  payload: any;
  published: boolean;
  publishedAt?: Date;
  createdAt: Date;
}

export interface CreateOutboxInput {
  aggregateType: string;
  aggregateId: string;
  type: string;
  payload: any;
}
