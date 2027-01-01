import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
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
  ) {
    await this.assertChild(childId, familyId);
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

    // A request waits for the parent unless a published rule already allows the target.
    let status: RequestStatus = 'PENDING';
    let decision: string | null = null;
    let decidedAt: Date | null = null;
    const decidedBy: string | null = null;

    if (type !== 'TIME') {
      const policy = await this.prisma.policy.findFirst({
        where: { childId, familyId, status: 'PUBLISHED' },
        orderBy: { version: 'desc' },
        include: { appRules: true, siteRules: true },
      });
      const allowed =
        type === 'APP'
          ? policy?.appRules.some(
              (rule) =>
                rule.state === 'ALLOWED' &&
                (rule.appName === dto.targetApp || rule.packageName === dto.targetApp),
            )
          : policy?.siteRules.some(
              (rule) => rule.state === 'ALLOWED' && rule.url === dto.targetUrl,
            );
      if (allowed) {
        status = 'APPROVED';
        decision = 'APPROVED';
        decidedAt = now;
      }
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
    const record = await this.prisma.$transaction(async (tx) => {
      // Conditional update so that two concurrent decisions cannot grant twice.
      const claimed = await tx.childRequest.updateMany({
        where: { id: request.id, status: 'PENDING' },
        data: { status: decision, decision, decidedAt: new Date(), decidedBy: userId },
      });
      if (claimed.count === 0) {
        throw new BadRequestException('Only pending requests can be decided');
      }
      if (decision === 'APPROVED') {
        await this.applyApproval(tx, request, familyId, userId);
      }
      return tx.childRequest.findUniqueOrThrow({
        where: { id: request.id },
        include: { child: { select: { pseudonym: true } } },
      });
    });
    return this.toDto(record);
  }

  /** Turns an approval into something the child's devices can apply. */
  private async applyApproval(
    tx: Prisma.TransactionClient,
    request: { childId: string; type: string; minutes: number | null; targetApp: string | null; targetUrl: string | null },
    familyId: string,
    userId: string,
  ) {
    const { childId } = request;
    let commandType = 'POLICY_UPDATE';

    if (request.type === 'TIME') {
      const endOfDay = new Date();
      endOfDay.setUTCHours(23, 59, 59, 999);
      await tx.timeGrant.create({
        data: { childId, grantedBy: userId, minutes: request.minutes ?? 0, expiresAt: endOfDay },
      });
      commandType = 'GRANT_TIME';
    } else {
      const policy = await tx.policy.findFirst({
        where: { childId, familyId, status: 'PUBLISHED' },
        orderBy: { version: 'desc' },
      });
      if (!policy) {
        throw new BadRequestException('Aucune règle publiée pour cet enfant : impossible d’appliquer la décision.');
      }
      if (request.type === 'APP' && request.targetApp) {
        const target = request.targetApp;
        const updated = await tx.appRule.updateMany({
          where: { policyId: policy.id, OR: [{ appName: target }, { packageName: target }] },
          data: { state: 'ALLOWED' },
        });
        if (updated.count === 0) {
          await tx.appRule.create({
            data: { policyId: policy.id, childId, appName: target, state: 'ALLOWED' },
          });
        }
      } else if (request.type === 'SITE' && request.targetUrl) {
        const updated = await tx.siteRule.updateMany({
          where: { policyId: policy.id, url: request.targetUrl },
          data: { state: 'ALLOWED' },
        });
        if (updated.count === 0) {
          await tx.siteRule.create({
            data: { policyId: policy.id, url: request.targetUrl, state: 'ALLOWED' },
          });
        }
      }
    }

    const devices = await tx.device.findMany({
      where: { familyId, profiles: { some: { childId } } },
      select: { id: true },
    });
    for (const device of devices) {
      await tx.command.create({
        data: {
          deviceId: device.id,
          type: commandType,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
    }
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