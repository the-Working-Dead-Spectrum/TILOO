var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from '../application/notifications.service.js';
import { NotificationDto, CreateNotificationDto, PushTokenDto, CreatePushTokenDto, } from './dtos/notifications.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let NotificationsController = class NotificationsController {
    notificationsService;
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    async list(req) {
        const notifications = await this.notificationsService.listByGuardian(req.user.sub);
        return notifications.map((n) => this.toDto(n));
    }
    async listByDevice(deviceId) {
        const notifications = await this.notificationsService.listByDevice(deviceId);
        return notifications.map((n) => this.toDto(n));
    }
    async create(dto) {
        const notification = await this.notificationsService.create({
            guardianId: dto.guardianId,
            deviceId: dto.deviceId,
            type: dto.type,
            title: dto.title,
            body: dto.body,
        });
        return this.toDto(notification);
    }
    async markRead(notificationId) {
        await this.notificationsService.markRead(notificationId);
    }
    async registerPushToken(dto) {
        const token = await this.notificationsService.registerPushToken({
            deviceId: dto.deviceId,
            token: dto.token,
        });
        return this.toPushTokenDto(token);
    }
    toDto(notification) {
        return {
            id: notification.id,
            guardianId: notification.guardianId,
            deviceId: notification.deviceId,
            type: notification.type,
            title: notification.title,
            body: notification.body,
            isRead: notification.isRead,
            createdAt: notification.createdAt,
        };
    }
    toPushTokenDto(token) {
        return {
            id: token.id,
            deviceId: token.deviceId,
            token: token.token,
            createdAt: token.createdAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List notifications for guardian' }),
    ApiResponse({ status: 200, type: [NotificationDto] }),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "list", null);
__decorate([
    Get('device/:deviceId'),
    ApiOperation({ summary: 'List notifications for device' }),
    ApiResponse({ status: 200, type: [NotificationDto] }),
    __param(0, Param('deviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "listByDevice", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Create notification' }),
    ApiResponse({ status: 201, type: NotificationDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateNotificationDto]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "create", null);
__decorate([
    Patch(':notificationId/read'),
    ApiOperation({ summary: 'Mark notification as read' }),
    ApiResponse({ status: 200, description: 'Marked' }),
    __param(0, Param('notificationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "markRead", null);
__decorate([
    Post('push-tokens'),
    ApiOperation({ summary: 'Register push token' }),
    ApiResponse({ status: 201, type: PushTokenDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePushTokenDto]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "registerPushToken", null);
NotificationsController = __decorate([
    ApiTags('notifications'),
    Controller('api/v1/notifications'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [NotificationsService])
], NotificationsController);
export { NotificationsController };
//# sourceMappingURL=notifications.controller.js.map