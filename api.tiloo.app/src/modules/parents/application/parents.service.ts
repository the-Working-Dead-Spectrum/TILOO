import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

@Injectable()
export class ParentsService {
  constructor(private readonly prisma: PrismaService) {}

  private startOfUtcDay(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  }

  private addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
  }

  private parseDate(value: string | undefined, fallback: Date): Date {
    if (!value) return fallback;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new BadRequestException('Invalid date');
    return date;
  }

  private toRequestDto(record: any) {
    return {
      id: record.id,
      childId: record.childId,
      childName: record.child?.pseudonym ?? '',
      type: record.type,
      status: record.status,
      decision: record.decision,
      minutes: record.minutes,
      targetApp: record.targetApp,
      targetUrl: record.targetUrl,
      note: record.note,
      expiresAt: record.expiresAt,
      createdAt: record.createdAt,
      decidedAt: record.decidedAt,
      decidedBy: record.decidedBy,
    };
  }

  async dashboard(userId: string, familyId: string) {
    const now = new Date();
    const todayStart = this.startOfUtcDay(now);
    const todayEnd = this.addDays(todayStart, 1);
    const weekStart = this.addDays(todayStart, -6);

    const children = await this.prisma.child.findMany({ where: { familyId }, orderBy: { createdAt: 'asc' } });
    const childIds = children.map((child) => child.id);

    const [usageRows, pendingRequests, devices, notifications] = await Promise.all([
      this.prisma.usageSession.findMany({
        where: { childId: { in: childIds }, startAt: { gte: weekStart, lt: todayEnd } },
        select: { childId: true, startAt: true, duration: true },
      }),
      this.prisma.childRequest.findMany({
        where: { child: { familyId }, status: 'PENDING' },
        include: { child: { select: { pseudonym: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.device.findMany({
        where: { familyId, isActive: true },
        include: { profiles: { select: { childId: true } } },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.notification.findMany({
        where: {
          OR: [
            { guardianId: userId },
            { guardianId: null, device: { familyId } },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const todayUsedByChild = new Map<string, number>();
    const weekByDate = new Map<string, number>();
    for (const row of usageRows) {
      const key = row.startAt.toISOString().slice(0, 10);
      weekByDate.set(key, (weekByDate.get(key) ?? 0) + row.duration);
      if (row.startAt >= todayStart && row.startAt < todayEnd) {
        todayUsedByChild.set(row.childId, (todayUsedByChild.get(row.childId) ?? 0) + row.duration);
      }
    }

    const pendingCountByChild = new Map<string, number>();
    for (const request of pendingRequests) {
      pendingCountByChild.set(request.childId, (pendingCountByChild.get(request.childId) ?? 0) + 1);
    }

    const childDtos = children.map((child) => ({
      id: child.id,
      pseudonym: child.pseudonym,
      avatar: child.avatar,
      ageBand: child.ageBand,
      language: child.language,
      dailyLimitMinutes: child.dailyLimitMinutes,
      todayUsedMinutes: todayUsedByChild.get(child.id) ?? 0,
      pendingRequests: pendingCountByChild.get(child.id) ?? 0,
      isActive: child.isActive,
    }));

    const deviceDtos = devices.map((device) => ({
      id: device.id,
      name: device.name,
      childIds: device.profiles.map((profile) => profile.childId),
      isActive: device.isActive,
      lastSyncAt: device.lastSyncAt,
      online:
        device.isActive &&
        !!device.lastSyncAt &&
        device.lastSyncAt.getTime() > now.getTime() - 24 * 60 * 60 * 1000,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    }));

    const notificationDtos = notifications.map((notification) => ({
      id: notification.id,
      guardianId: notification.guardianId,
      deviceId: notification.deviceId,
      type: notification.type,
      title: notification.title,
      body: notification.body,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    }));

    const week = Array.from({ length: 7 }, (_, index) => {
      const date = this.addDays(todayStart, index - 6);
      const key = date.toISOString().slice(0, 10);
      return { date: key, minutes: weekByDate.get(key) ?? 0 };
    });

    const totalToday = children.reduce((sum, child) => sum + (todayUsedByChild.get(child.id) ?? 0), 0);
    const onlineDevices = deviceDtos.filter((device) => device.online).length;

    return {
      generatedAt: now,
      children: childDtos,
      requests: pendingRequests.map((request) => this.toRequestDto(request)),
      devices: deviceDtos,
      notifications: notificationDtos,
      week,
      kpis: {
        todayUsedMinutes: totalToday,
        pendingRequests: pendingRequests.length,
        activeChildren: children.filter((child) => child.isActive).length,
        onlineDevices,
        totalDevices: devices.length,
      },
    };
  }

  async report(childId: string, familyId: string, from?: string, to?: string) {
    const child = await this.prisma.child.findFirst({ where: { id: childId, familyId } });
    if (!child) throw new NotFoundException('Child not found');

    const now = new Date();
    const defaultTo = this.startOfUtcDay(now);
    const defaultFrom = this.addDays(defaultTo, -6);
    const fromDate = this.startOfUtcDay(this.parseDate(from, defaultFrom));
    const toDate = this.startOfUtcDay(this.parseDate(to, defaultTo));
    if (toDate < fromDate) throw new BadRequestException('to must be after from');
    const toExclusive = this.addDays(toDate, 1);

    const [sessions, requests] = await Promise.all([
      this.prisma.usageSession.findMany({
        where: { childId, startAt: { gte: fromDate, lt: toExclusive } },
        select: { appName: true, startAt: true, duration: true },
      }),
      this.prisma.childRequest.findMany({
        where: { childId, createdAt: { gte: fromDate, lt: toExclusive } },
        include: { child: { select: { pseudonym: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const days = new Map<string, number>();
    const byApp = new Map<string, number>();
    for (const session of sessions) {
      const key = session.startAt.toISOString().slice(0, 10);
      days.set(key, (days.get(key) ?? 0) + session.duration);
      const appName = session.appName ?? 'Autre';
      byApp.set(appName, (byApp.get(appName) ?? 0) + session.duration);
    }

    const rangeDays: { date: string; minutes: number }[] = [];
    for (let date = new Date(fromDate); date < toExclusive; date = this.addDays(date, 1)) {
      const key = date.toISOString().slice(0, 10);
      rangeDays.push({ date: key, minutes: days.get(key) ?? 0 });
    }

    return {
      child: {
        id: child.id,
        pseudonym: child.pseudonym,
        avatar: child.avatar,
        ageBand: child.ageBand,
        language: child.language,
        dailyLimitMinutes: child.dailyLimitMinutes,
      },
      range: {
        from: fromDate.toISOString().slice(0, 10),
        to: toDate.toISOString().slice(0, 10),
        timezone: 'UTC',
      },
      totalMinutes: sessions.reduce((sum, session) => sum + session.duration, 0),
      days: rangeDays,
      byApp: Array.from(byApp, ([appName, minutes]) => ({ appName, minutes })).sort(
        (a, b) => b.minutes - a.minutes,
      ),
      requests: requests.map((request) => this.toRequestDto(request)),
    };
  }
}