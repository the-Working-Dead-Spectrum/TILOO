import type { NotificationRepository, Notification, CreateNotificationInput } from '../domain/interfaces.js';
import type { PushTokenRepository, PushToken, CreatePushTokenInput } from '../domain/interfaces.js';
export declare class NotificationsService {
    private readonly notificationRepository;
    private readonly pushTokenRepository;
    constructor(notificationRepository: NotificationRepository, pushTokenRepository: PushTokenRepository);
    listByGuardian(guardianId: string): Promise<Notification[]>;
    listByDevice(deviceId: string): Promise<Notification[]>;
    create(data: CreateNotificationInput): Promise<Notification>;
    markRead(id: string): Promise<void>;
    registerPushToken(data: CreatePushTokenInput): Promise<PushToken>;
    unregisterPushToken(deviceId: string): Promise<void>;
}
