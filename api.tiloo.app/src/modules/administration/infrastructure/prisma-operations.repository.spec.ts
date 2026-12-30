import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaOperationsRepository } from './prisma-operations.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockQueryRaw = vi.fn();
const mockQueryRawUnsafe = vi.fn();

const mockPrismaService = {
  $queryRaw: mockQueryRaw,
  $queryRawUnsafe: mockQueryRawUnsafe,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService & {
  $queryRaw: ReturnType<typeof vi.fn>;
  $queryRawUnsafe: ReturnType<typeof vi.fn>;
};

describe('PrismaOperationsRepository', () => {
  let repository: PrismaOperationsRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaOperationsRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaOperationsRepository>(PrismaOperationsRepository);
  });

  describe('findHealthStatus', () => {
    it('should return health statuses', async () => {
      const rows = [
        { service: 'api', status: 'healthy', responseTimeMs: 45, lastChecked: new Date() },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findHealthStatus();

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('healthy');
    });
  });

  describe('findSyncStatus', () => {
    it('should return sync statuses', async () => {
      const rows = [
        { deviceId: 'd-1', lastSyncAt: new Date(), pendingEvents: 0, errors: 0 },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findSyncStatus();

      expect(result).toHaveLength(1);
      expect(result[0].deviceId).toBe('d-1');
    });
  });

  describe('findNotificationStatus', () => {
    it('should return notification statuses', async () => {
      const rows = [
        { provider: 'fcm', status: 'healthy', lastSentAt: new Date() },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findNotificationStatus();

      expect(result).toHaveLength(1);
      expect(result[0].provider).toBe('fcm');
    });
  });

  describe('findBackups', () => {
    it('should return backups', async () => {
      const rows = [
        { id: 'b-1', type: 'full', status: 'success', startedAt: new Date(), completedAt: new Date(), sizeBytes: 1000 },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findBackups();

      expect(result).toHaveLength(1);
      expect(result[0].type).toBe('full');
    });
  });

  describe('findRestoreTests', () => {
    it('should return restore tests', async () => {
      const rows = [
        { id: 'rt-1', status: 'success', testedAt: new Date(), notes: 'OK' },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findRestoreTests();

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('success');
    });
  });

  describe('findDeviceVersions', () => {
    it('should return device versions', async () => {
      const rows = [
        { version: '2.0', deviceCount: 50, isMinimumRequired: false },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findDeviceVersions();

      expect(result).toHaveLength(1);
      expect(result[0].version).toBe('2.0');
    });
  });

  describe('findCompatibleDevices', () => {
    it('should return compatible devices', async () => {
      const rows = [
        { model: 'iPad', osVersion: '17', supported: true },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findCompatibleDevices();

      expect(result).toHaveLength(1);
      expect(result[0].model).toBe('iPad');
    });
  });

  describe('createAnnouncement', () => {
    it('should create and return an announcement', async () => {
      const input = { title: 'Info', message: 'Message', expiresAt: new Date() };
      const row = {
        id: 'ann-1', title: 'Info', message: 'Message', publishedAt: new Date(), expiresAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.createAnnouncement(input);

      expect(result.id).toBe('ann-1');
      expect(result.title).toBe('Info');
    });
  });
});
