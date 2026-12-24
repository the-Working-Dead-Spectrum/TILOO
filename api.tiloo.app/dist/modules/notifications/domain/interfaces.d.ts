export interface NotificationRepository {
    findByGuardian(guardianId: string): Promise<Notification[]>;
    findByDevice(deviceId: string): Promise<Notification[]>;
    create(data: CreateNotificationInput): Promise<Notification>;
    markRead(id: string): Promise<void>;
}
export interface Notification {
    id: string;
    guardianId?: string;
    deviceId?: string;
    type: string;
    title: string;
    body: string;
    isRead: boolean;
    createdAt: Date;
}
export interface CreateNotificationInput {
    guardianId?: string;
    deviceId?: string;
    type: string;
    title: string;
    body: string;
}
export interface PushTokenRepository {
    findByDevice(deviceId: string): Promise<PushToken | null>;
    create(data: CreatePushTokenInput): Promise<PushToken>;
    delete(deviceId: string): Promise<void>;
}
export interface PushToken {
    id: string;
    deviceId: string;
    token: string;
    createdAt: Date;
}
export interface CreatePushTokenInput {
    deviceId: string;
    token: string;
}
