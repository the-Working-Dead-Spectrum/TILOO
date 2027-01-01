import { describe, expect, it, vi } from 'vitest';
import { DeviceSyncService } from './device-sync.service.js';
import type { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

describe('DeviceSyncService', () => {
  it('refuses usage for a child that is not linked to the device', async () => {
    const prisma = {
      deviceProfile: { findFirst: vi.fn().mockResolvedValue(null) },
      usageSession: { create: vi.fn() },
    };
    const service = new DeviceSyncService(prisma as unknown as PrismaService);

    await expect(service.recordUsage('d', 'c', '2026-12-31', 5)).rejects.toThrow('not linked');
    expect(prisma.usageSession.create).not.toHaveBeenCalled();
  });

  it('saves the pet of a linked child only', async () => {
    const prisma = {
      deviceProfile: { findFirst: vi.fn().mockResolvedValueOnce({}).mockResolvedValueOnce(null) },
      child: { update: vi.fn() },
    };
    const service = new DeviceSyncService(prisma as unknown as PrismaService);

    await service.setAvatar('d', 'c', 'cat');
    expect(prisma.child.update).toHaveBeenCalledWith({ where: { id: 'c' }, data: { avatar: 'cat' } });
    await expect(service.setAvatar('d', 'other', 'cat')).rejects.toThrow('not linked');
    expect(prisma.child.update).toHaveBeenCalledTimes(1);
  });
});
