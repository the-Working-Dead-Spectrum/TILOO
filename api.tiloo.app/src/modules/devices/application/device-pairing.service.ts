import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

// 32 symbols: no 0/O or 1/I, which are easy to confuse when typing.
export const PAIRING_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const CODE_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class DevicePairingService {
  constructor(private readonly prisma: PrismaService) {}

  async createCode(familyId: string): Promise<{ code: string; expiresAt: Date }> {
    const code = Array.from({ length: CODE_LENGTH }, () =>
      PAIRING_ALPHABET[randomInt(PAIRING_ALPHABET.length)]).join('');
    const expiresAt = new Date(Date.now() + CODE_TTL_MS);

    await this.prisma.$transaction(async (tx) => {
      // A new code replaces the family's unused ones.
      await tx.pairingCode.deleteMany({ where: { familyId, usedAt: null } });
      await tx.pairingCode.create({ data: { familyId, code, expiresAt } });
    });
    return { code, expiresAt };
  }

  /** Called by a device that has no account yet: the code is its only proof. */
  async redeem(code: string, name: string): Promise<{ deviceId: string; deviceToken: string }> {
    const invalid = () => new BadRequestException('Code invalide ou expiré');
    return this.prisma.$transaction(async (tx) => {
      // No family is known yet, so RLS needs elevated access to find the code.
      await tx.$executeRaw`SELECT set_config('app.admin_access', 'true', true)`;
      const pairing = await tx.pairingCode.findUnique({
        where: { code: code.toUpperCase() },
        include: { family: { select: { isSuspended: true } } },
      });
      if (!pairing || pairing.family.isSuspended) throw invalid();

      const deviceId = randomUUID();
      const now = new Date();
      // Conditional update: two devices cannot consume the same code.
      const claimed = await tx.pairingCode.updateMany({
        where: { id: pairing.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now, usedByDeviceId: deviceId },
      });
      if (claimed.count === 0) throw invalid();

      // Back to the scope of this family only.
      await tx.$executeRaw`SELECT set_config('app.admin_access', 'false', true), set_config('app.family_id', ${pairing.familyId}, true)`;
      const deviceToken = randomBytes(32).toString('hex');
      await tx.device.create({
        data: { id: deviceId, familyId: pairing.familyId, name, deviceToken },
      });
      return { deviceId, deviceToken };
    });
  }

  async linkChild(deviceId: string, childId: string, familyId: string): Promise<void> {
    const [device, child] = await Promise.all([
      this.prisma.device.findFirst({ where: { id: deviceId, familyId, isActive: true }, select: { id: true } }),
      this.prisma.child.findFirst({ where: { id: childId, familyId }, select: { id: true } }),
    ]);
    if (!device) throw new NotFoundException('Device not found');
    if (!child) throw new NotFoundException('Child not found');

    const active = await this.prisma.deviceProfile.findFirst({ where: { deviceId, isActive: true } });
    await this.prisma.deviceProfile.upsert({
      where: { deviceId_childId: { deviceId, childId } },
      update: {},
      create: { deviceId, childId, isActive: !active },
    });
  }

  async unlinkChild(deviceId: string, childId: string, familyId: string): Promise<void> {
    await this.prisma.deviceProfile.deleteMany({
      where: { deviceId, childId, device: { familyId } },
    });
  }

  async unlinkAll(deviceId: string, familyId: string): Promise<void> {
    await this.prisma.deviceProfile.deleteMany({ where: { deviceId, device: { familyId } } });
  }

  async getDeviceProfiles(deviceId: string) {
    const deviceProfiles = await this.prisma.deviceProfile.findMany({
      where: { deviceId },
      include: { child: true },
    });

    return deviceProfiles.map((dp) => ({
      id: dp.child.id,
      pseudonym: dp.child.pseudonym,
      avatar: dp.child.avatar,
      ageBand: dp.child.ageBand,
      language: dp.child.language,
      isActive: dp.isActive,
      dailyLimitMinutes: dp.child.dailyLimitMinutes,
    }));
  }
}
