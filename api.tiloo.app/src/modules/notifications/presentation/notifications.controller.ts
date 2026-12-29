import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from '../application/notifications.service.js';
import {
  NotificationDto,
  CreateNotificationDto,
  PushTokenDto,
  CreatePushTokenDto,
} from './dtos/notifications.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('notifications')
@Controller('api/v1/notifications')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'List notifications for guardian' })
  @ApiResponse({ status: 200, type: [NotificationDto] })
  async list(@Request() req: AuthenticatedRequest): Promise<NotificationDto[]> {
    const notifications = await this.notificationsService.listByGuardian(req.user!.sub);
    return notifications.map((n) => this.toDto(n));
  }

  @Get('device/:deviceId')
  @ApiOperation({ summary: 'List notifications for device' })
  @ApiResponse({ status: 200, type: [NotificationDto] })
  async listByDevice(@Param('deviceId') deviceId: string, @Request() req: AuthenticatedRequest): Promise<NotificationDto[]> {
    const notifications = await this.notificationsService.listByDevice(deviceId, req.user!.familyId);
    return notifications.map((n) => this.toDto(n));
  }

  @Post()
  @ApiOperation({ summary: 'Create notification' })
  @ApiResponse({ status: 201, type: NotificationDto })
  async create(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreateNotificationDto,
  ): Promise<NotificationDto> {
    const notification = await this.notificationsService.create({
      guardianId: dto.guardianId,
      deviceId: dto.deviceId,
      type: dto.type,
      title: dto.title,
      body: dto.body,
      familyId: req.user!.familyId,
    });
    return this.toDto(notification);
  }

  @Patch(':notificationId/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Marked' })
  async markRead(@Param('notificationId') notificationId: string, @Request() req: AuthenticatedRequest): Promise<void> {
    await this.notificationsService.markRead(notificationId, req.user!.familyId);
  }

  @Post('push-tokens')
  @ApiOperation({ summary: 'Register push token' })
  @ApiResponse({ status: 201, type: PushTokenDto })
  async registerPushToken(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreatePushTokenDto,
  ): Promise<PushTokenDto> {
    const token = await this.notificationsService.registerPushToken({
      deviceId: dto.deviceId,
      token: dto.token,
      familyId: req.user!.familyId,
    });
    return this.toPushTokenDto(token);
  }

  private toDto(notification: any): NotificationDto {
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

  private toPushTokenDto(token: any): PushTokenDto {
    return {
      id: token.id,
      deviceId: token.deviceId,
      token: token.token,
      createdAt: token.createdAt,
    };
  }
}
