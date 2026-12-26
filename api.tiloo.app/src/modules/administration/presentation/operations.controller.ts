import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OperationsService } from '../application/operations.service.js';
import {
  HealthStatusDto,
  SyncStatusDto,
  NotificationStatusDto,
  BackupStatusDto,
  RestoreTestDto,
  DeviceVersionDto,
  CompatibleDeviceDto,
  AnnouncementDto,
  CreateAnnouncementDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - exploitation technique')
@Controller('api/v1/admin/operations')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class OperationsController {
  constructor(private readonly operationsService: OperationsService) {}

  @Get('health')
  @ApiOperation({ summary: 'Sant\u00e9 des serveurs' })
  @ApiResponse({ status: 200, type: [HealthStatusDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_HEALTH_READ)
  async getHealth(): Promise<HealthStatusDto[]> {
    return this.operationsService.getHealthStatus();
  }

  @Get('sync')
  @ApiOperation({ summary: '\u00c9tat des synchronisations' })
  @ApiResponse({ status: 200, type: [SyncStatusDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_SYNC_READ)
  async getSync(): Promise<SyncStatusDto[]> {
    return this.operationsService.getSyncStatus();
  }

  @Get('notifications')
  @ApiOperation({ summary: '\u00c9tat des notifications' })
  @ApiResponse({ status: 200, type: [NotificationStatusDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_NOTIFICATIONS_READ)
  async getNotifications(): Promise<NotificationStatusDto[]> {
    return this.operationsService.getNotificationStatus();
  }

  @Get('backups')
  @ApiOperation({ summary: '\u00c9tat des sauvegardes' })
  @ApiResponse({ status: 200, type: [BackupStatusDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_BACKUPS_READ)
  async getBackups(): Promise<BackupStatusDto[]> {
    return this.operationsService.getBackups();
  }

  @Get('restore-tests')
  @ApiOperation({ summary: 'R\u00e9sultats des tests de restauration' })
  @ApiResponse({ status: 200, type: [RestoreTestDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_BACKUPS_READ)
  async getRestoreTests(): Promise<RestoreTestDto[]> {
    return this.operationsService.getRestoreTests();
  }

  @Get('versions')
  @ApiOperation({ summary: 'Versions install\u00e9es et version minimale' })
  @ApiResponse({ status: 200, type: [DeviceVersionDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_VERSIONS_READ)
  async getDeviceVersions(): Promise<DeviceVersionDto[]> {
    return this.operationsService.getDeviceVersions();
  }

  @Get('compatible-devices')
  @ApiOperation({ summary: 'Appareils officiellement compatibles' })
  @ApiResponse({ status: 200, type: [CompatibleDeviceDto] })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_VERSIONS_READ)
  async getCompatibleDevices(): Promise<CompatibleDeviceDto[]> {
    return this.operationsService.getCompatibleDevices();
  }

  @Post('announcements')
  @ApiOperation({ summary: 'Publier une annonce de service (sans publicit\u00e9)' })
  @ApiResponse({ status: 201, type: AnnouncementDto })
  @RequirePermission(ADMIN_PERMISSIONS.OPERATIONS_ANNOUNCEMENTS_CREATE)
  async createAnnouncement(
    @Body(new ValidationPipe()) dto: CreateAnnouncementDto,
  ): Promise<AnnouncementDto> {
    return this.operationsService.createAnnouncement({
      title: dto.title,
      message: dto.message,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    });
  }
}
