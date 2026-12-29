import { Injectable } from '@nestjs/common';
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
  StatsResult,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRepository implements AdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]> {
    const conditions: any[] = [];
    if (filters.search) {
      conditions.push(sql`email ILIKE ${'%' + filters.search + '%'}`);
    }
    if (filters.isSuspended !== undefined) {
      conditions.push(sql`is_suspended = ${filters.isSuspended}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, email, is_suspended as "isSuspended", last_sync_at as "lastSyncAt",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM family ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToFamily(r));
  }

  async findFamilyById(id: string): Promise<Family | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, email, is_suspended as "isSuspended", last_sync_at as "lastSyncAt",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM family WHERE id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToFamily(rows[0]);
  }

  async suspendFamily(familyId: string, motif: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE family SET is_suspended = true, suspension_motif = ${motif}, suspended_at = NOW()
      WHERE id = ${familyId}
    `);
    await this.logAudit({
      action: 'family.suspend',
      cible: `family:${familyId}`,
      auteurId: 'system',
      auteurEmail: 'system@tiloo.app',
      motif,
    });
  }

  async reactivateFamily(familyId: string, motif: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE family SET is_suspended = false, suspension_motif = NULL, reactivated_at = NOW()
      WHERE id = ${familyId}
    `);
    await this.logAudit({
      action: 'family.reactivate',
      cible: `family:${familyId}`,
      auteurId: 'system',
      auteurEmail: 'system@tiloo.app',
      motif,
    });
  }

  async findDevicesByFamily(familyId: string): Promise<Device[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, name, version, sync_status as "syncStatus", family_id as "familyId",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM device WHERE family_id = ${familyId} ORDER BY created_at DESC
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

  async revokeDevice(deviceId: string, motif: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE device SET is_active = false, revoked_at = NOW(), revocation_motif = ${motif} WHERE id = ${deviceId}
    `);
    await this.logAudit({
      action: 'device.revoke',
      cible: `device:${deviceId}`,
      auteurId: 'system',
      auteurEmail: 'system@tiloo.app',
      motif,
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

  async purgeOlderThanAuditLogs(cutoffDate: Date): Promise<{ deletedCount: number }> {
    const result = await this.prisma.$queryRaw(sql`
      DELETE FROM audit_log
      WHERE created_at < ${cutoffDate}
      RETURNING id
    `);
    const rows = result as any[];
    return { deletedCount: rows.length };
  }

  async countStats(filters: StatsFilter): Promise<StatsResult> {
    let query: string;
    let values: any[] = [];

    switch (filters.indicator) {
      case 'total_families':
        query = `SELECT COUNT(*) as count FROM family`;
        break;
      case 'total_enfants':
        query = `SELECT COUNT(*) as count FROM child`;
        break;
      case 'total_appareils':
        query = `SELECT COUNT(*) as count FROM device`;
        break;
      case 'familles_actives_30j':
        query = `SELECT COUNT(DISTINCT family_id) as count FROM device WHERE last_sync_at >= NOW() - INTERVAL '30 days'`;
        break;
      case 'autorisations_retirees':
        query = `SELECT COUNT(*) as count FROM device WHERE is_active = false`;
        break;
      default:
        return {
          value: 0,
          masked: true,
          periodeCalcul: '',
          dateDerniereActualisation: new Date(),
        };
    }

    const result = await this.prisma.$queryRawUnsafe(query, ...values);
    const count = parseInt((result as any[])[0].count, 10);
    const masked = count > 0 && count < (filters.minFamilies ?? 10);

    return {
      value: masked ? 0 : count,
      masked,
      periodeCalcul: '30 derniers jours',
      dateDerniereActualisation: new Date(),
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
    await this.prisma.$queryRaw(sql`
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
