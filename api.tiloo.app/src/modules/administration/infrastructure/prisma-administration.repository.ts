import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
import type {
  AdminRepository,
  Family,
  AdminFamilyFilter,
  AuditLogEntry,
  AdminAuditFilter,
  Device,
  StatsFilter,
  StatsIndicator,
  StatsResult,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRepository implements AdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]> {
    const conditions: any[] = [];
    if (filters.search) {
      const search = `%${filters.search}%`;
      conditions.push(sql`(f.name ILIKE ${search} OR EXISTS (
        SELECT 1 FROM users u WHERE u.family_id = f.id AND u.email ILIKE ${search}
      ))`);
    }
    if (filters.isSuspended !== undefined) {
      conditions.push(sql`f.is_suspended = ${filters.isSuspended}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT f.id,
              (SELECT u.email FROM users u WHERE u.family_id = f.id ORDER BY u.id ASC LIMIT 1) as email,
              f.is_suspended as "isSuspended", NULL::timestamptz as "lastSyncAt",
              f.created_at as "createdAt", f.updated_at as "updatedAt"
       FROM families f ${whereClause}
       ORDER BY f.created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToFamily(r));
  }

  async findFamilyById(id: string): Promise<Family | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT f.id,
              (SELECT u.email FROM users u WHERE u.family_id = f.id ORDER BY u.id ASC LIMIT 1) as email,
              f.is_suspended as "isSuspended", NULL::timestamptz as "lastSyncAt",
              f.created_at as "createdAt", f.updated_at as "updatedAt"
       FROM families f WHERE f.id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToFamily(rows[0]);
  }

  async suspendFamily(familyId: string, motif: string, actor: { userId: string; email: string; ip?: string }): Promise<void> {
    await this.prisma.$executeRaw(sql`
      UPDATE families SET is_suspended = true, suspension_motif = ${motif}, suspended_at = NOW()
      WHERE id = ${familyId}
    `);
    await this.logAudit({
      action: 'family.suspend',
      cible: `family:${familyId}`,
      auteurId: actor.userId,
      auteurEmail: actor.email,
      motif,
      ip: actor.ip,
    });
  }

  async reactivateFamily(familyId: string, motif: string, actor: { userId: string; email: string; ip?: string }): Promise<void> {
    await this.prisma.$executeRaw(sql`
      UPDATE families SET is_suspended = false, suspension_motif = NULL, reactivated_at = NOW()
      WHERE id = ${familyId}
    `);
    await this.logAudit({
      action: 'family.reactivate',
      cible: `family:${familyId}`,
      auteurId: actor.userId,
      auteurEmail: actor.email,
      motif,
      ip: actor.ip,
    });
  }

  async findDevicesByFamily(familyId: string): Promise<Device[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, name, version, sync_status as "syncStatus", family_id as "familyId",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM devices WHERE family_id = ${familyId} ORDER BY created_at DESC
    `);
    return (result as any[]).map((r) => ({
      id: r.id,
      name: r.name,
      version: r.version,
      syncStatus: r.syncStatus,
      familyId: r.familyId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  async revokeDevice(deviceId: string, motif: string, actor: { userId: string; email: string; ip?: string }): Promise<void> {
    await this.prisma.$executeRaw(sql`
      UPDATE devices SET is_active = false, revoked_at = NOW(), revocation_motif = ${motif} WHERE id = ${deviceId}
    `);
    await this.logAudit({
      action: 'device.revoke',
      cible: `device:${deviceId}`,
      auteurId: actor.userId,
      auteurEmail: actor.email,
      motif,
      ip: actor.ip,
    });
  }

  async findAllAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]> {
    const conditions: any[] = [];
    if (filters.auteurId) {
      conditions.push(sql`auteur_id = ${filters.auteurId}`);
    }
    if (filters.action) {
      conditions.push(sql`action = ${filters.action}`);
    }
    if (filters.cible) {
      conditions.push(sql`cible ILIKE ${'%' + filters.cible + '%'}`);
    }
    if (filters.startDate) {
      conditions.push(sql`created_at >= ${filters.startDate}`);
    }
    if (filters.endDate) {
      conditions.push(sql`created_at <= ${filters.endDate}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 100;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, auteur_id as "auteurId", auteur_email as "auteurEmail", action, cible,
             motif, created_at as "date", ip
       FROM audit_log ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToAuditLog(r));
  }

  async countStats(filters: StatsFilter): Promise<StatsResult> {
    let query: string;

    switch (filters.indicator) {
      case 'total_families':
        query = `SELECT COUNT(*) as count FROM families`;
        break;
      case 'total_enfants':
        query = `SELECT COUNT(*) as count FROM children`;
        break;
      case 'total_appareils':
        query = `SELECT COUNT(*) as count FROM devices`;
        break;
      case 'familles_actives_30j':
        query = `SELECT COUNT(DISTINCT family_id) as count FROM devices WHERE updated_at >= NOW() - INTERVAL '30 days'`;
        break;
      case 'autorisations_retirees':
        query = `SELECT COUNT(*) as count FROM devices WHERE is_active = false`;
        break;
      default:
        throw new BadRequestException(`Unsupported statistics indicator: ${filters.indicator}`);
    }

    const result = await this.prisma.$queryRaw(sql.raw(query));
    const count = parseInt((result as any[])[0].count, 10);
    const masked = count > 0 && count < (filters.minFamilies ?? 10);

    return {
      value: masked ? 0 : count,
      masked,
      periodeCalcul: '30 derniers jours',
      dateDerniereActualisation: new Date(),
    };
  }

  async countAllStats(
    minFamilies = 10,
  ): Promise<Record<StatsIndicator, StatsResult>> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT
        (SELECT COUNT(*) FROM families) AS total_families,
        (SELECT COUNT(*) FROM children) AS total_enfants,
        (SELECT COUNT(*) FROM devices) AS total_appareils,
        (SELECT COUNT(DISTINCT family_id) FROM devices
          WHERE updated_at >= NOW() - INTERVAL '30 days') AS familles_actives_30j,
        (SELECT COUNT(*) FROM devices WHERE is_active = false) AS autorisations_retirees
    `);
    const rows = result as Array<Record<StatsIndicator, bigint | number | string>>;
    const row = rows[0];
    if (!row) {
      throw new Error('Statistics query returned no result');
    }

    const dateDerniereActualisation = new Date();
    const toStatsResult = (indicator: StatsIndicator): StatsResult => {
      const count = Number(row[indicator]);
      const masked = count > 0 && count < minFamilies;
      return {
        value: masked ? 0 : count,
        masked,
        periodeCalcul: '30 derniers jours',
        dateDerniereActualisation,
      };
    };

    return {
      total_families: toStatsResult('total_families'),
      total_enfants: toStatsResult('total_enfants'),
      total_appareils: toStatsResult('total_appareils'),
      familles_actives_30j: toStatsResult('familles_actives_30j'),
      autorisations_retirees: toStatsResult('autorisations_retirees'),
    };
  }

  private async logAudit(data: {
    action: string;
    cible: string;
    auteurId: string;
    auteurEmail: string;
    motif?: string;
    ip?: string;
  }): Promise<void> {
    await this.prisma.$executeRaw(sql`
      INSERT INTO audit_log (auteur_id, auteur_email, action, cible, motif, ip, created_at)
      VALUES (${data.auteurId}, ${data.auteurEmail}, ${data.action}, ${data.cible}, ${data.motif ?? null}, ${data.ip ?? null}, NOW())
    `);
  }

  private mapToFamily(record: any): Family {
    return {
      id: record.id,
      emailMasked: this.maskEmail(record.email),
      accountState: record.isSuspended ? 'suspended' : 'active',
      devices: [],
      lastSyncAt: record.lastSyncAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private mapToAuditLog(record: any): AuditLogEntry {
    return {
      id: record.id,
      auteurId: record.auteurId,
      auteurEmail: record.auteurEmail,
      action: record.action,
      cible: record.cible,
      motif: record.motif,
      date: record.date,
      ip: record.ip,
    };
  }

  private maskEmail(email: string): string {
    if (!email) return '';
    const [local, domain] = email.split('@');
    if (!local || !domain) return email;
    const maskedLocal = local.length <= 2 ? local[0] + '*' : local[0] + '*'.repeat(local.length - 2) + local[local.length - 1];
    return `${maskedLocal}@${domain}`;
  }
}
