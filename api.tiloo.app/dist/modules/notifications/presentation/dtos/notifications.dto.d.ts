export declare class NotificationDto {
    id: string;
    guardianId?: string;
    deviceId?: string;
    type: string;
    title: string;
    body: string;
    isRead: boolean;
    createdAt: Date;
}
export declare class CreateNotificationDto {
    guardianId?: string;
    deviceId?: string;
    type: string;
    title: string;
    body: string;
}
export declare class PushTokenDto {
    id: string;
    deviceId: string;
    token: string;
    createdAt: Date;
}
export declare class CreatePushTokenDto {
    deviceId: string;
    token: string;
}
