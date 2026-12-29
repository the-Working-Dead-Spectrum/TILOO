import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaDevicePushTokenRepository } from './prisma-device-push-token.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockQueryRaw = vi.fn();
const mockPrismaService = {
  $queryRaw: mockQueryRaw,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService & { $queryRaw: ReturnType<typeof vi.fn> };

const tokenRecord = {
  id: 'token-1',
  userId: 'user-1',
  deviceId: 'device-1',
  fcmToken: 'fcm-token-1',
  platform: 'android',
  status: 'active',
  lastSeenAt: null,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-02'),
};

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

  it('scopes token lookup to the authenticated user', async () => {
    mockQueryRaw.mockResolvedValue([tokenRecord]);

    const result = await repository.findByFcmToken('user-1', 'fcm-token-1');

    expect(mockQueryRaw.mock.calls[0][0].sql).toContain('user_id =');
    expect(mockQueryRaw.mock.calls[0][0].sql).toContain('fcm_token =');
    expect(mockQueryRaw.mock.calls[0][0].values).toEqual(['user-1', 'fcm-token-1']);
    expect(result).toMatchObject({ id: 'token-1', userId: 'user-1', fcmToken: 'fcm-token-1' });
  });

  it('creates tokens only for a device owned by the authenticated family', async () => {
    mockQueryRaw
      .mockResolvedValueOnce([{ familyId: 'family-1' }])
      .mockResolvedValueOnce([{ id: 'device-1' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([tokenRecord]);

    const result = await repository.create({
      userId: 'user-1',
      deviceId: 'device-1',
      fcmToken: 'fcm-token-1',
      platform: 'android',
    });

    expect(mockQueryRaw.mock.calls[1][0].sql).toContain('family_id =');
    expect(mockQueryRaw.mock.calls[3][0].sql).toContain('INSERT INTO device_push_tokens');
    expect(result.userId).toBe('user-1');
  });

  it('rejects a device belonging to another family', async () => {
    mockQueryRaw
      .mockResolvedValueOnce([{ familyId: 'family-1' }])
      .mockResolvedValueOnce([]);

    await expect(repository.create({
      userId: 'user-1',
      deviceId: 'device-outside-family',
      fcmToken: 'fcm-token-1',
      platform: 'web',
    })).rejects.toThrow('Device not found for this family');
    expect(mockQueryRaw).toHaveBeenCalledTimes(2);
  });

  it('updates and revokes tokens only when they belong to the authenticated user', async () => {
    mockQueryRaw
      .mockResolvedValueOnce([{ id: 'token-1', deviceId: 'device-1' }])
      .mockResolvedValueOnce([{ familyId: 'family-1' }])
      .mockResolvedValueOnce([{ id: 'device-1' }])
      .mockResolvedValueOnce([{ ...tokenRecord, status: 'active' }])
      .mockResolvedValueOnce([]);

    await repository.update('user-1', 'token-1', { deviceId: 'device-1' });
    await repository.revoke('user-1', 'token-1');

    expect(mockQueryRaw.mock.calls[3][0].sql).toContain('WHERE id =');
    expect(mockQueryRaw.mock.calls[3][0].sql).toContain('AND user_id =');
    expect(mockQueryRaw.mock.calls[4][0].sql).toContain("status = 'revoked'");
    expect(mockQueryRaw.mock.calls[4][0].sql).toContain('WHERE id =');
    expect(mockQueryRaw.mock.calls[4][0].sql).toContain('AND user_id =');
  });
});
