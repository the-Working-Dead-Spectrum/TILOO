import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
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
export class PrismaAdminRepository extends BaseRepository implements AdminRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'family');
  }

  async findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]> {
    const where: any = {};
    if (filters.search) {
      where.email = { ilike: `%${filters.search}%` };
    }
    if (filters.isSuspended !== undefined) {
      where.is_suspended = filters.isSuspended;
    }
    const records = await this.findMany({
      where,
      orderBy: { created_at: 'desc' },
      take: filters.limit ?? 50,
      skip: filters.offset ?? 0,
    });
    return records.map((r: any) => this.mapToFamily(r));
  }

  async findFamilyById(id: string): Promise<Family | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToFamily(record);
  }

  async suspendFamily(familyId: string, motif: string): Promise<void> {
    await this.update({
      where: { id: familyId },
      data: { is_suspended: true, suspension_motif: motif, suspended_at: new Date() },
    });
    await this.logAudit({
      action: 'family.suspend',
      cible: `family:${familyId}`,
      auteurId: 'system',
      auteurEmail: 'system@tiloo.app',
      motif,
    });
  }

  async reactivateFamily(familyId: string, motif: string): Promise<void> {
    await this.update({
      where: { id: familyId },
      data: { is_suspended: false, suspension_motif: null, reactivated_at: new Date() },
    });
    await this.logAudit({
      action: 'family.reactivate',
      cible: `family:${familyId}`,
      auteurId: 'system',
      auteurEmail: 'system@tiloo.app',
      motif,
    });
  }

  async findDevicesByFamily(familyId: string): Promise<Device[]> {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const result = await pool.query(
      `SELECT id, name, version, sync_status as "syncStatus", family_id as "familyId",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM device WHERE family_id = $1 ORDER BY created_at DESC`,
      [familyId],
    );
    await pool.end();
    return result.rows.map((r: any) => ({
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
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query(
      `UPDATE device SET is_active = false, revoked_at = $1, revocation_motif = $2 WHERE id = $3`,
      [new Date(), motif, deviceId],
    );
    await pool.end();
    await this.logAudit({
      action: 'device.revoke',
      cible: `device:${deviceId}`,
      auteurId: 'system',
      auteurEmail: 'system@tiloo.app',
      motif,
    });
  }

  async findAllAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]> {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.auteurId) {
      conditions.push(`auteur_id = $${paramIndex++}`);
      values.push(filters.auteurId);
    }
    if (filters.action) {
      conditions.push(`action = $${paramIndex++}`);
      values.push(filters.action);
    }
    if (filters.cible) {
      conditions.push(`cible ILIKE $${paramIndex++}`);
      values.push(`%${filters.cible}%`);
    }
    if (filters.startDate) {
      conditions.push(`created_at >= $${paramIndex++}`);
      values.push(filters.startDate);
    }
    if (filters.endDate) {
      conditions.push(`created_at <= $${paramIndex++}`);
      values.push(filters.endDate);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 100;
    const offset = filters.offset ?? 0;
    values.push(limit, offset);

    const text = `
      SELECT id, auteur_id as "auteurId", auteur_email as "auteurEmail", action, cible,
             motif, created_at as "date", ip
      FROM audit_log${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const result = await pool.query(text, values);
    await pool.end();
    return result.rows.map((r: any) => this.mapToAuditLog(r));
  }

  async countStats(filters: StatsFilter): Promise<StatsResult> {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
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
        await pool.end();
        return { value: 0, masked: true, periodeCalcul: '', dateDerniereActualisation: new Date() };
    }

    const result = await pool.query(query, values);
    const count = parseInt(result.rows[0].count, 10);
    const masked = count > 0 && count < (filters.minFamilies ?? 10);
    await pool.end();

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
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query(
      `INSERT INTO audit_log (auteur_id, auteur_email, action, cible, motif, ip, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [data.auteurId, data.auteurEmail, data.action, data.cible, data.motif ?? null, data.ip ?? null],
    );
    await pool.end();
  }

  private mapToFamily(record: any): Family {
    return {
      id: record.id,
      emailMasked: this.maskEmail(record.email),
      accountState: record.is_suspended ? 'suspended' : 'active',
      devices: [],
      lastSyncAt: record.last_sync_at,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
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
