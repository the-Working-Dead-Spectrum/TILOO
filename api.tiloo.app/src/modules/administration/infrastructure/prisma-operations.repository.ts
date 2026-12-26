import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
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
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findHealthStatus(): Promise<HealthStatus[]> {
    const result = await this.pool.query(
      `SELECT service, status, response_time_ms as "responseTimeMs", last_checked as "lastChecked"
       FROM service_health ORDER BY service`
    );
    return result.rows;
  }

  async findSyncStatus(): Promise<SyncStatus[]> {
    const result = await this.pool.query(
      `SELECT device_id as "deviceId", last_sync_at as "lastSyncAt",
              pending_events as "pendingEvents", errors
       FROM device_sync_status ORDER BY last_sync_at DESC`
    );
    return result.rows;
  }

  async findNotificationStatus(): Promise<NotificationStatus[]> {
    const result = await this.pool.query(
      `SELECT provider, status, last_sent_at as "lastSentAt"
       FROM notification_provider_status ORDER BY provider`
    );
    return result.rows;
  }

  async findBackups(): Promise<BackupStatus[]> {
    const result = await this.pool.query(
      `SELECT id, type, status, started_at as "startedAt", completed_at as "completedAt", size_bytes as "sizeBytes"
       FROM backup ORDER BY started_at DESC`
    );
    return result.rows;
  }

  async findRestoreTests(): Promise<RestoreTest[]> {
    const result = await this.pool.query(
      `SELECT id, status, tested_at as "testedAt", notes
       FROM restore_test ORDER BY tested_at DESC`
    );
    return result.rows;
  }

  async findDeviceVersions(): Promise<DeviceVersion[]> {
    const result = await this.pool.query(
      `SELECT version, device_count as "deviceCount", is_minimum_required as "isMinimumRequired"
       FROM device_version ORDER BY version DESC`
    );
    return result.rows;
  }

  async findCompatibleDevices(): Promise<CompatibleDevice[]> {
    const result = await this.pool.query(
      `SELECT model, os_version as "osVersion", supported
       FROM compatible_device ORDER BY model`
    );
    return result.rows;
  }

  async createAnnouncement(data: CreateAnnouncementInput): Promise<Announcement> {
    const result = await this.pool.query(
      `INSERT INTO announcement (title, message, published_at, expires_at)
       VALUES ($1, $2, NOW(), $3)
       RETURNING id, title, message, published_at as "publishedAt", expires_at as "expiresAt"`,
      [data.title, data.message, data.expiresAt],
    );
    return result.rows[0];
  }
}
