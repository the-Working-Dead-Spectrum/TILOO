import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

@Injectable()
export class DeviceSyncService {
  constructor(private readonly prisma: PrismaService) {}

  /** Everything a device needs to apply the parent's rules. */
  async sync(deviceId: string) {
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

    const links = await this.prisma.deviceProfile.findMany({
      where: { deviceId, child: { isActive: true } },
      include: { child: true },
      orderBy: { createdAt: 'asc' },
    });
    const childIds: string[] = links.map((link: { childId: string }) => link.childId);
    const [grants, elsewhere, command] = await Promise.all([
      this.prisma.timeGrant.findMany({ where: { childId: { in: childIds }, expiresAt: { gt: now } } }),
      this.prisma.usageSession.findMany({
        where: { childId: { in: childIds }, deviceId: { not: deviceId }, startAt: { gte: today } },
      }),
      this.prisma.command.findFirst({
        where: {
          deviceId,
          type: { in: ['LOCK', 'UNLOCK'] },
          status: { not: 'CANCELLED' },
          expiresAt: { gt: now },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    await this.prisma.command.updateMany({
      where: { deviceId, status: 'PENDING' },
      data: { status: 'DELIVERED' },
    });
    await this.prisma.device.update({ where: { id: deviceId }, data: { lastSyncAt: now } });

    const sum = (rows: any[], childId: string, field: string): number =>
      rows.filter((row) => row.childId === childId).reduce((total, row) => total + row[field], 0);

    return {
      locked: command?.type === 'LOCK',
      profiles: links.map(({ child }: { child: any }) => ({
        id: child.id,
        pseudonym: child.pseudonym,
        avatar: child.avatar,
        ageBand: child.ageBand,
        language: child.language,
        dailyLimitMinutes: child.dailyLimitMinutes,
        grantedMinutes: sum(grants, child.id, 'minutes'),
        usedElsewhereMinutes: sum(elsewhere, child.id, 'duration'),
      })),
    };
  }

  /** The child picks a pet on the tablet; only a child linked to it can be changed. */
  async setAvatar(deviceId: string, childId: string, avatar: string): Promise<void> {
    const link = await this.prisma.deviceProfile.findFirst({ where: { deviceId, childId } });
    if (!link) throw new NotFoundException('Child not linked to this device');
    await this.prisma.child.update({ where: { id: childId }, data: { avatar } });
  }

  /** The device sends its running total for the day: one row per child and day. */
  async recordUsage(deviceId: string, childId: string, date: string, minutes: number): Promise<void> {
    const link = await this.prisma.deviceProfile.findFirst({ where: { deviceId, childId } });
    if (!link) throw new NotFoundException('Child not linked to this device');

    const startAt = new Date(`${date}T00:00:00Z`);
    const existing = await this.prisma.usageSession.findFirst({
      where: { deviceId, childId, startAt, appName: null },
    });
    if (existing) {
      await this.prisma.usageSession.update({
        where: { id: existing.id },
        data: { duration: Math.max(existing.duration, minutes) },
      });
    } else {
      await this.prisma.usageSession.create({ data: { deviceId, childId, startAt, duration: minutes } });
    }
  }
}
