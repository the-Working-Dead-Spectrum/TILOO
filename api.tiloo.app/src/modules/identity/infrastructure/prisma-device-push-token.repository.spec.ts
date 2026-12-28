import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaDevicePushTokenRepository } from './prisma-device-push-token.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaPushToken = {
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const mockPrismaService = {
  pushToken: mockPrismaPushToken,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaDevicePushTokenRepository', () => {
  let repository: PrismaDevicePushTokenRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaDevicePushTokenRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaDevicePushTokenRepository>(PrismaDevicePushTokenRepository);
  });

  describe('findByUserId', () => {
    it('should return all push tokens (no userId field in Prisma schema)', async () => {
      const records = [
        { id: 'token-1', deviceId: 'device-1', token: 'fcm-token-1', createdAt: new Date('2026-01-01') },
        { id: 'token-2', deviceId: 'device-2', token: 'fcm-token-2', createdAt: new Date('2026-01-02') },
      ];
      mockPrismaPushToken.findMany.mockResolvedValue(records);

      const result = await repository.findByUserId('user-1');

      expect(mockPrismaPushToken.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].fcmToken).toBe('fcm-token-1');
      expect(result[0].userId).toBe('');
    });

    it('should return an empty array when no tokens', async () => {
      mockPrismaPushToken.findMany.mockResolvedValue([]);

      const result = await repository.findByUserId('user-empty');

      expect(result).toEqual([]);
    });
  });

  describe('findByFcmToken', () => {
    it('should return a push token when found', async () => {
      const record = {
        id: 'token-1',
        deviceId: 'device-1',
        token: 'fcm-token-abc',
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaPushToken.findUnique.mockResolvedValue(record);

      const result = await repository.findByFcmToken('fcm-token-abc');

      expect(mockPrismaPushToken.findUnique).toHaveBeenCalledWith({ where: { token: 'fcm-token-abc' } });
      expect(result?.id).toBe('token-1');
      expect(result?.fcmToken).toBe('fcm-token-abc');
    });

    it('should return null when not found', async () => {
      mockPrismaPushToken.findUnique.mockResolvedValue(null);

      const result = await repository.findByFcmToken('unknown-token');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a push token with deviceId', async () => {
      const input = { userId: 'user-1', fcmToken: 'fcm-token-new', platform: 'android' as const, deviceId: 'device-1' };
      const created = {
        id: 'token-new',
        deviceId: 'device-1',
        token: 'fcm-token-new',
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaPushToken.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaPushToken.create).toHaveBeenCalledWith({
        data: { deviceId: 'device-1', token: 'fcm-token-new' },
      });
      expect(result.id).toBe('token-new');
      expect(result.fcmToken).toBe('fcm-token-new');
    });

    it('should generate a deviceId when not provided', async () => {
      const input = { userId: 'user-1', fcmToken: 'fcm-token-new', platform: 'web' as const };
      const created = {
        id: 'token-new',
        deviceId: '550e8400-e29b-41d4-a716-446655440000',
        token: 'fcm-token-new',
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaPushToken.create.mockResolvedValue(created);
      vi.spyOn(crypto, 'randomUUID').mockReturnValue('550e8400-e29b-41d4-a716-446655440000');

      const result = await repository.create(input);

      expect(mockPrismaPushToken.create).toHaveBeenCalledWith({
        data: { deviceId: '550e8400-e29b-41d4-a716-446655440000', token: 'fcm-token-new' },
      });
      expect(result.id).toBe('token-new');
    });
  });

  describe('update', () => {
    it('should update deviceId and fcmToken (mapped to token)', async () => {
      const updated = {
        id: 'token-1',
        deviceId: 'device-2',
        token: 'fcm-token-updated',
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaPushToken.update.mockResolvedValue(updated);

      const result = await repository.update('token-1', {
        deviceId: 'device-2',
        fcmToken: 'fcm-token-updated',
      });

      expect(mockPrismaPushToken.update).toHaveBeenCalledWith({
        where: { id: 'token-1' },
        data: { deviceId: 'device-2', token: 'fcm-token-updated' },
      });
      expect(result.deviceId).toBe('device-2');
      expect(result.fcmToken).toBe('fcm-token-updated');
    });
  });

  describe('revoke', () => {
    it('should delete the push token (no status field in Prisma schema)', async () => {
      mockPrismaPushToken.delete.mockResolvedValue({});

      await repository.revoke('token-1');

      expect(mockPrismaPushToken.delete).toHaveBeenCalledWith({ where: { id: 'token-1' } });
    });
  });
});
