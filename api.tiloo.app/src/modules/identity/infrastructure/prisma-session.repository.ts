import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  SessionRepository,
  Session,
  CreateSessionInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSessionInput): Promise<Session> {
    // Session.refreshToken is required in Prisma but not in CreateSessionInput.
    // Generate one here.
    const expiresAt = data.expiresAt ?? new Date(Date.now() + 24 * 60 * 60 * 1000);
    const record = await this.prisma.session.create({
      data: {
        guardianId: data.userId,
        refreshToken: crypto.randomUUID(),
        expiresAt,
      },
    });
    return this.mapToDomain(record);
  }

  async findById(id: string): Promise<Session | null> {
    const record = await this.prisma.session.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async revoke(id: string): Promise<void> {
    await this.prisma.session.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { guardianId: userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async findActiveByUser(userId: string): Promise<Session[]> {
    const records = await this.prisma.session.findMany({
      where: { guardianId: userId, revokedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async findAllByUser(userId: string): Promise<Session[]> {
    const records = await this.prisma.session.findMany({
      where: { guardianId: userId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  private mapToDomain(record: any): Session {
    return {
      id: record.id,
      userId: record.guardianId,
      deviceId: undefined, // not present in Prisma Session schema
      lastActivityAt: record.createdAt, // not present in Prisma Session schema; fall back to createdAt
      revokedAt: record.revokedAt,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
    };
  }
}
