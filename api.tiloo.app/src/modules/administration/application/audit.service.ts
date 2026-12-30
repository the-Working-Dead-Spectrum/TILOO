import { Injectable, Inject } from '@nestjs/common';
import type { AuditService } from '../domain/interfaces.js';
import type { AdminRepository, AdminAuditFilter, AuditLogEntry } from '../domain/interfaces.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';

@Injectable()
export class AdminAuditService implements AuditService {
  constructor(
    @Inject('AdminRepository') private readonly adminRepository: AdminRepository,
    private readonly prisma: PrismaService,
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
    await this.prisma.$executeRaw(sql`
      INSERT INTO audit_log (auteur_id, auteur_email, action, cible, motif, ip, details, created_at)
      VALUES (
        ${auteurId}, ${auteurEmail}, ${action}, ${cible}, ${motif ?? null},
        ${ip ?? null}, ${details ? JSON.stringify(details) : null}::jsonb, NOW()
      )
    `);
  }

  async listLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]> {
    return this.adminRepository.findAllAuditLogs(filters);
  }

}
