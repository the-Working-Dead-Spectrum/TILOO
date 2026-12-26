import { Injectable, Inject } from '@nestjs/common';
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
export class OperationsService {
  constructor(
    @Inject('OperationsRepository')
    private readonly operationsRepository: OperationsRepository,
  ) {}

  async getHealthStatus(): Promise<HealthStatus[]> {
    return this.operationsRepository.findHealthStatus();
  }

  async getSyncStatus(): Promise<SyncStatus[]> {
    return this.operationsRepository.findSyncStatus();
  }

  async getNotificationStatus(): Promise<NotificationStatus[]> {
    return this.operationsRepository.findNotificationStatus();
  }

  async getBackups(): Promise<BackupStatus[]> {
    return this.operationsRepository.findBackups();
  }

  async getRestoreTests(): Promise<RestoreTest[]> {
    return this.operationsRepository.findRestoreTests();
  }

  async getDeviceVersions(): Promise<DeviceVersion[]> {
    return this.operationsRepository.findDeviceVersions();
  }

  async getCompatibleDevices(): Promise<CompatibleDevice[]> {
    return this.operationsRepository.findCompatibleDevices();
  }

  async createAnnouncement(data: CreateAnnouncementInput): Promise<Announcement> {
    return this.operationsRepository.createAnnouncement(data);
  }
}
