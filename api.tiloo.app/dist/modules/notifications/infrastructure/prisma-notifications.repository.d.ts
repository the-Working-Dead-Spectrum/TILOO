import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { NotificationRepository, Notification, CreateNotificationInput } from '../domain/interfaces.js';
import type { PushTokenRepository, PushToken, CreatePushTokenInput } from '../domain/interfaces.js';
export declare class PrismaNotificationRepository extends BaseRepository implements NotificationRepository {
    constructor();
    findByGuardian(guardianId: string): Promise<Notification[]>;
    findByDevice(deviceId: string): Promise<Notification[]>;
    create(data: CreateNotificationInput): Promise<Notification>;
    markRead(id: string): Promise<void>;
    private mapToDomain;
}
export declare class PrismaPushTokenRepository extends BaseRepository implements PushTokenRepository {
    constructor();
    findByDevice(deviceId: string): Promise<PushToken | null>;
    create(data: CreatePushTokenInput): Promise<PushToken>;
    delete(deviceId: string): Promise<void>;
    private mapToDomain;
}
