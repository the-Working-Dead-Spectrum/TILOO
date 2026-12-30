import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
import type {
  OperationsRepository,
  HealthStatus,
  SyncStatus,
  NotificationStatus,
  BackupStatus,
  RestoreTest,
  DeviceVersion,
  CompatibleDevice,
  Announcement,
  CreateAnnouncementInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaOperationsRepository implements OperationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findHealthStatus(): Promise<HealthStatus[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT service, status, response_time_ms as "responseTimeMs", last_checked as "lastChecked"
       FROM service_health ORDER BY service
    `);
    return result as any[];
  }

  async findSyncStatus(): Promise<SyncStatus[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT device_id as "deviceId", last_sync_at as "lastSyncAt",
              pending_events as "pendingEvents", errors
       FROM device_sync_status ORDER BY last_sync_at DESC
    `);
    return result as any[];
  }

  async findNotificationStatus(): Promise<NotificationStatus[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT provider, status, last_sent_at as "lastSentAt"
       FROM notification_provider_status ORDER BY provider
    `);
    return result as any[];
  }

  async findBackups(): Promise<BackupStatus[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, type, status, started_at as "startedAt", completed_at as "completedAt", size_bytes as "sizeBytes"
       FROM backup ORDER BY started_at DESC
    `);
    return result as any[];
  }

  async findRestoreTests(): Promise<RestoreTest[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, status, tested_at as "testedAt", notes
       FROM restore_test ORDER BY tested_at DESC
    `);
    return result as any[];
  }

  async findDeviceVersions(): Promise<DeviceVersion[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT version, device_count as "deviceCount", is_minimum_required as "isMinimumRequired"
       FROM device_version ORDER BY version DESC
    `);
    return result as any[];
  }

  async findCompatibleDevices(): Promise<CompatibleDevice[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT model, os_version as "osVersion", supported
       FROM compatible_device ORDER BY model
    `);
    return result as any[];
  }

  async createAnnouncement(data: CreateAnnouncementInput): Promise<Announcement> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO announcement (title, message, published_at, expires_at)
      VALUES (${data.title}, ${data.message}, NOW(), ${data.expiresAt})
      RETURNING id, title, message, published_at as "publishedAt", expires_at as "expiresAt"
    `);
    return (result as any[])[0];
  }
}
