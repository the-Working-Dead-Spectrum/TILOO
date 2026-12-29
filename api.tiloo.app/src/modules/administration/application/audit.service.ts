import { Injectable, Inject } from '@nestjs/common';
import type { AuditService } from '../domain/interfaces.js';
import type { AdminRepository, AdminAuditFilter, AuditLogEntry } from '../domain/interfaces.js';

@Injectable()
export class AdminAuditService implements AuditService {
  constructor(
    @Inject('AdminRepository') private readonly adminRepository: AdminRepository,
  ) {}

  async log(
    action: string,
    cible: string,
    auteurId: string,
    auteurEmail: string,
    motif?: string,
    ip?: string,
    details?: any,
  ): Promise<void> {
    const pool = (this.adminRepository as any).pool;
    if (pool) {
      await pool.query(
        `INSERT INTO audit_log (auteur_id, auteur_email, action, cible, motif, ip, details, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [auteurId, auteurEmail, action, cible, motif ?? null, ip ?? null, details ? JSON.stringify(details) : null],
      );
    }
  }

  async listLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]> {
    return this.adminRepository.findAllAuditLogs(filters);
  }

  async purgeOldLogs(cutoffDate: Date): Promise<{ deletedCount: number }> {
    return this.adminRepository.purgeOlderThanAuditLogs(cutoffDate);
  }
}
