import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import {
  PrismaNotificationRepository,
  PrismaPushTokenRepository,
} from './prisma-notifications.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaNotification = {
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaPushToken = {
  findFirst: vi.fn(),
  create: vi.fn(),
  deleteMany: vi.fn(),
};

const mockPrismaService = {
  notification: mockPrismaNotification,
  pushToken: mockPrismaPushToken,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaNotificationRepository', () => {
  let repository: PrismaNotificationRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaNotificationRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaNotificationRepository>(PrismaNotificationRepository);
  });

  describe('findByGuardian', () => {
    it('should return notifications for a guardian', async () => {
      const records = [
        { id: 'notif-1', guardianId: null, deviceId: null, type: 'ALERT', title: 'T1', body: 'B1', isRead: false, createdAt: new Date() },
        { id: 'notif-2', guardianId: 'guardian-1', deviceId: 'device-1', type: 'INFO', title: 'T2', body: 'B2', isRead: true, createdAt: new Date() },
      ];
      mockPrismaNotification.findMany.mockResolvedValue(records);

      const result = await repository.findByGuardian('guardian-1');

      expect(mockPrismaNotification.findMany).toHaveBeenCalledWith({
        where: { guardianId: 'guardian-1' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].guardianId).toBeUndefined();
      expect(result[1].guardianId).toBe('guardian-1');
    });

    it('should return an empty array when no notifications', async () => {
      mockPrismaNotification.findMany.mockResolvedValue([]);

      const result = await repository.findByGuardian('guardian-empty');

      expect(result).toEqual([]);
    });
  });

  describe('findByDevice', () => {
    it('should return notifications for a device', async () => {
      const records = [
        { id: 'notif-1', guardianId: 'guardian-1', deviceId: 'device-1', type: 'ALERT', title: 'T1', body: 'B1', isRead: false, createdAt: new Date() },
      ];
      mockPrismaNotification.findMany.mockResolvedValue(records);

      const result = await repository.findByDevice('device-1');

      expect(mockPrismaNotification.findMany).toHaveBeenCalledWith({
        where: { deviceId: 'device-1' },
      });
      expect(result).toHaveLength(1);
    });

    it('should return an empty array when no notifications', async () => {
      mockPrismaNotification.findMany.mockResolvedValue([]);

      const result = await repository.findByDevice('device-empty');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a notification', async () => {
      const input = {
        guardianId: 'guardian-1',
        deviceId: 'device-1',
        type: 'ALERT',
        title: 'Screen time limit',
        body: 'Limit reached',
      };
      const created = {
        id: 'notif-new',
        guardianId: 'guardian-1',
        deviceId: 'device-1',
        type: 'ALERT',
        title: 'Screen time limit',
        body: 'Limit reached',
        isRead: false,
        createdAt: new Date(),
      };
      mockPrismaNotification.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaNotification.create).toHaveBeenCalledWith({
        data: {
          guardianId: 'guardian-1',
          deviceId: 'device-1',
          type: 'ALERT',
          title: 'Screen time limit',
          body: 'Limit reached',
        },
      });
      expect(result.id).toBe('notif-new');
      expect(result.isRead).toBe(false);
    });

    it('should default optional guardianId and deviceId to null when undefined', async () => {
      const input = { type: 'INFO', title: 'T', body: 'B' };
      const created = {
        id: 'notif-new',
        guardianId: null,
        deviceId: null,
        type: 'INFO',
        title: 'T',
        body: 'B',
        isRead: false,
        createdAt: new Date(),
      };
      mockPrismaNotification.create.mockResolvedValue(created);

      await repository.create(input);

      expect(mockPrismaNotification.create).toHaveBeenCalledWith({
        data: {
          guardianId: null,
          deviceId: null,
          type: 'INFO',
          title: 'T',
          body: 'B',
        },
      });
    });
  });

  describe('markRead', () => {
    it('should mark a notification as read', async () => {
      mockPrismaNotification.update.mockResolvedValue({});

      await repository.markRead('notif-1');

      expect(mockPrismaNotification.update).toHaveBeenCalledWith({
        where: { id: 'notif-1' },
        data: { isRead: true },
      });
    });
  });
});

describe('PrismaPushTokenRepository', () => {
  let repository: PrismaPushTokenRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaPushTokenRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaPushTokenRepository>(PrismaPushTokenRepository);
  });

  describe('findByDevice', () => {
    it('should return a push token when found', async () => {
      const record = {
        id: 'token-1',
        deviceId: 'device-1',
        token: 'fcm-token-abc',
        createdAt: new Date(),
      };
      mockPrismaPushToken.findFirst.mockResolvedValue(record);

      const result = await repository.findByDevice('device-1');

      expect(mockPrismaPushToken.findFirst).toHaveBeenCalledWith({
        where: { deviceId: 'device-1' },
      });
      expect(result?.id).toBe('token-1');
      expect(result?.token).toBe('fcm-token-abc');
    });

    it('should return null when no token found', async () => {
      mockPrismaPushToken.findFirst.mockResolvedValue(null);

      const result = await repository.findByDevice('device-unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a push token', async () => {
      const input = { deviceId: 'device-1', token: 'fcm-token-xyz' };
      const created = {
        id: 'token-new',
        deviceId: 'device-1',
        token: 'fcm-token-xyz',
        createdAt: new Date(),
      };
      mockPrismaPushToken.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaPushToken.create).toHaveBeenCalledWith({
        data: { deviceId: 'device-1', token: 'fcm-token-xyz' },
      });
      expect(result.id).toBe('token-new');
      expect(result.token).toBe('fcm-token-xyz');
    });
  });

  describe('delete', () => {
    it('should delete push tokens for a device', async () => {
      mockPrismaPushToken.deleteMany.mockResolvedValue({ count: 1 });

      await repository.delete('device-1');

      expect(mockPrismaPushToken.deleteMany).toHaveBeenCalledWith({
        where: { deviceId: 'device-1' },
      });
    });
  });
});
