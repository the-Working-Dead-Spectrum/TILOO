import { NotificationsService } from '../application/notifications.service.js';
import { NotificationDto, CreateNotificationDto, PushTokenDto, CreatePushTokenDto } from './dtos/notifications.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    list(req: AuthenticatedRequest): Promise<NotificationDto[]>;
    listByDevice(deviceId: string): Promise<NotificationDto[]>;
    create(dto: CreateNotificationDto): Promise<NotificationDto>;
    markRead(notificationId: string): Promise<void>;
    registerPushToken(dto: CreatePushTokenDto): Promise<PushTokenDto>;
    private toDto;
    private toPushTokenDto;
}
