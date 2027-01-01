import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DevicePairingService, PAIRING_ALPHABET } from './device-pairing.service.js';
import type { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

describe('DevicePairingService', () => {
  const prisma = {
    pairingCode: { deleteMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn() },
    device: { create: vi.fn(), findFirst: vi.fn() },
    child: { findFirst: vi.fn() },
    deviceProfile: { upsert: vi.fn(), findFirst: vi.fn() },
    $executeRaw: vi.fn(),
    $transaction: vi.fn(),
  };
  const service = new DevicePairingService(prisma as unknown as PrismaService);

  beforeEach(() => {
    vi.clearAllMocks();
    prisma.$transaction.mockImplementation((run) => run(prisma));
  });

  it('creates a 6-character code', async () => {
    const { code } = await service.createCode('fam-1');
    expect(code).toMatch(new RegExp(`^[${PAIRING_ALPHABET}]{6}$`));
  });

  it('does not create a device when the code was already used', async () => {
    prisma.pairingCode.findUnique.mockResolvedValue({ id: 'p', familyId: 'fam-1', family: { isSuspended: false } });
    prisma.pairingCode.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.redeem('ABC234', 'Tablette')).rejects.toThrow('Code invalide');
    expect(prisma.device.create).not.toHaveBeenCalled();
  });

  it('refuses a child from another family', async () => {
    prisma.device.findFirst.mockResolvedValue({ id: 'd' });
    prisma.child.findFirst.mockResolvedValue(null);
    await expect(service.linkChild('d', 'c', 'fam-1')).rejects.toThrow('Child not found');
    expect(prisma.deviceProfile.upsert).not.toHaveBeenCalled();
  });
});
