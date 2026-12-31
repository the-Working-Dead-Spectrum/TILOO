import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { CreateChildRequestDto } from '../presentation/dto/child-request.dto.js';
import type { DecideChildRequestDto } from '../presentation/dto/decide-child-request.dto.js';

type RequestStatus = 'PENDING' | 'APPROVED' | 'DENIED' | 'CANCELLED';

@Injectable()
export class ChildRequestService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertChild(childId: string, familyId: string) {
    const child = await this.prisma.child.findFirst({ where: { id: childId, familyId } });
    if (!child) throw new NotFoundException('Child not found');
    return child;
  }

  private toDto(record: any) {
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

  async create(
    childId: string,
    familyId: string,
    dto: CreateChildRequestDto,
    idempotencyKey?: string,
    userId?: string,
  ) {
    const child = await this.assertChild(childId, familyId);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const type = (dto.type ?? 'TIME').toUpperCase();

    if (type === 'TIME' && (!dto.minutes || dto.minutes <= 0)) {
      throw new BadRequestException('minutes is required for TIME requests');
    }
    if (type === 'APP' && !dto.targetApp) {
      throw new BadRequestException('targetApp is required for APP requests');
    }
    if (type === 'SITE' && !dto.targetUrl) {
      throw new BadRequestException('targetUrl is required for SITE requests');
    }

    if (idempotencyKey) {
      const existing = await this.prisma.childRequest.findUnique({
        where: { idempotencyKey },
        include: { child: { select: { pseudonym: true } } },
      });
      if (existing) {
        if (existing.childId !== childId) {
          throw new BadRequestException('Idempotency key reused with a different child');
        }
        return this.toDto(existing);
      }
    }

    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    const usage = await this.prisma.usageSession.aggregate({
      where: { childId, startAt: { gte: todayStart, lt: todayEnd } },
      _sum: { duration: true },
    });
    const usedToday = usage._sum.duration ?? 0;

    let status: RequestStatus = 'PENDING';
    let decision: string | null = null;
    let decidedAt: Date | null = null;
    let decidedBy: string | null = null;

    const policy = await this.prisma.policy.findFirst({
      where: { childId, familyId, status: 'PUBLISHED' },
      orderBy: { version: 'desc' },
      include: { appRules: true, siteRules: true },
    });

    let allowed = false;

    if (type === 'TIME') {
      const minutes = dto.minutes ?? 0;
      const grant = await this.prisma.timeGrant.findFirst({
        where: { childId, isUsed: false, expiresAt: { gt: now } },
        orderBy: { expiresAt: 'asc' },
      });

      if (grant && grant.minutes >= minutes) {
        allowed = true;
        const remaining = grant.minutes - minutes;
        await this.prisma.timeGrant.update({
          where: { id: grant.id },
          data: remaining > 0 ? { minutes: remaining } : { isUsed: true },
        });
      } else {
        allowed = usedToday + minutes <= child.dailyLimitMinutes;
      }
    } else {
      const target = type === 'APP' ? dto.targetApp : dto.targetUrl;
      const blocked = policy?.appRules.some(
        (rule) =>
          rule.state === 'BLOCKED' &&
          (type === 'APP' && (rule.appName === target || rule.packageName === target)),
      ) || policy?.siteRules.some((rule) => rule.state === 'BLOCKED' && rule.url === target);

      allowed = !blocked;
    }

    if (allowed) {
      status = 'APPROVED';
      decision = 'APPROVED';
      decidedAt = now;
      decidedBy = userId ?? null;
    }

    const data = {
      childId,
      type,
      status,
      decision,
      minutes: dto.minutes ?? null,
      targetApp: dto.targetApp ?? null,
      targetUrl: dto.targetUrl ?? null,
      note: dto.note ?? null,
      expiresAt,
      decidedAt,
      decidedBy,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    };

    try {
      const record = await this.prisma.childRequest.create({
        data,
        include: { child: { select: { pseudonym: true } } },
      });
      return this.toDto(record);
    } catch (error: any) {
      if (error?.code === 'P2002' && idempotencyKey) {
        const existing = await this.prisma.childRequest.findUnique({
          where: { idempotencyKey },
          include: { child: { select: { pseudonym: true } } },
        });
        if (existing) return this.toDto(existing);
      }
      throw error;
    }
  }

  async listByChild(childId: string, familyId: string) {
    await this.assertChild(childId, familyId);
    const records = await this.prisma.childRequest.findMany({
      where: { childId },
      include: { child: { select: { pseudonym: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => this.toDto(record));
  }

  async listByFamily(familyId: string) {
    const records = await this.prisma.childRequest.findMany({
      where: { child: { familyId } },
      include: { child: { select: { pseudonym: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => this.toDto(record));
  }

  async decide(requestId: string, familyId: string, userId: string, dto: DecideChildRequestDto) {
    const request = await this.prisma.childRequest.findFirst({
      where: { id: requestId, child: { familyId } },
      include: { child: { select: { pseudonym: true } } },
    });
    if (!request) throw new NotFoundException('Request not found');
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Only pending requests can be decided');
    }

    const decision = dto.decision === 'APPROVED' ? 'APPROVED' : 'DENIED';
    const record = await this.prisma.childRequest.update({
      where: { id: request.id },
      data: {
        status: decision,
        decision,
        decidedAt: new Date(),
        decidedBy: userId,
      },
      include: { child: { select: { pseudonym: true } } },
    });
    return this.toDto(record);
  }

  async cancel(requestId: string, familyId: string, userId: string) {
    const request = await this.prisma.childRequest.findFirst({
      where: { id: requestId, child: { familyId } },
      include: { child: { select: { pseudonym: true } } },
    });
    if (!request) throw new NotFoundException('Request not found');
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Only pending requests can be cancelled');
    }

    const record = await this.prisma.childRequest.update({
      where: { id: request.id },
      data: {
        status: 'CANCELLED',
        decision: 'CANCELLED',
        decidedAt: new Date(),
        decidedBy: userId,
      },
      include: { child: { select: { pseudonym: true } } },
    });
    return this.toDto(record);
  }
}