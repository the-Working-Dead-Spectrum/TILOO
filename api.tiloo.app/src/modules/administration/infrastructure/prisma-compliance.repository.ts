import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
import type {
  ComplianceRequestRepository,
  ComplianceRequest,
  ComplianceRequestFilter,
  CreateComplianceRequestInput,
  UpdateComplianceRequestInput,
  ComplianceRepository,
  RetentionPolicy,
  TermsVersion,
  AcceptanceProof,
  Incident,
  Provider,
  CreateIncidentInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaComplianceRepository implements ComplianceRequestRepository, ComplianceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: ComplianceRequestFilter): Promise<ComplianceRequest[]> {
    const conditions: any[] = [];
    if (filters.type) {
      conditions.push(sql`type = ${filters.type}`);
    }
    if (filters.status) {
      conditions.push(sql`status = ${filters.status}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, type, requester_id as "requesterId", requester_email as "requesterEmail",
              status, motif, identity_verified as "identityVerified",
              executed_at as "executedAt", proof_of_execution as "proofOfExecution",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM compliance_request ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<ComplianceRequest | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, type, requester_id as "requesterId", requester_email as "requesterEmail",
              status, motif, identity_verified as "identityVerified",
              executed_at as "executedAt", proof_of_execution as "proofOfExecution",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM compliance_request WHERE id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  async create(data: CreateComplianceRequestInput): Promise<ComplianceRequest> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO compliance_request (type, requester_id, requester_email, status, motif, identity_verified, created_at, updated_at)
      VALUES (${data.type}, ${data.requesterId}, ${data.requesterEmail}, 'pending', ${data.motif}, false, NOW(), NOW())
      RETURNING id, type, requester_id as "requesterId", requester_email as "requesterEmail",
                status, motif, identity_verified as "identityVerified",
                executed_at as "executedAt", proof_of_execution as "proofOfExecution",
                created_at as "createdAt", updated_at as "updatedAt"
    `);
    return this.mapToDomain((result as any[])[0]);
  }

  async update(id: string, data: UpdateComplianceRequestInput): Promise<ComplianceRequest> {
    const setParts: any[] = [];

    const fieldMap: Record<string, string> = {
      status: 'status',
      identityVerified: 'identity_verified',
      executedAt: 'executed_at',
      proofOfExecution: 'proof_of_execution',
      motif: 'motif',
    };

    for (const [key, value] of Object.entries(data ?? {})) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      setParts.push(sql`${sql.raw(dbField)} = ${value}`);
    }

    setParts.push(sql`updated_at = NOW()`);

    const result = await this.prisma.$queryRaw(sql`
      UPDATE compliance_request SET ${sql.join(setParts, ', ')}
      WHERE id = ${id}
      RETURNING id, type, requester_id as "requesterId", requester_email as "requesterEmail",
                status, motif, identity_verified as "identityVerified",
                executed_at as "executedAt", proof_of_execution as "proofOfExecution",
                created_at as "createdAt", updated_at as "updatedAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  async findRetentionPolicies(): Promise<RetentionPolicy[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT data_type as "dataType", duration_days as "durationDays", last_purge_at as "lastPurgeAt"
       FROM retention_policy ORDER BY data_type
    `);
    return result as any[];
  }

  async findTermsVersions(): Promise<TermsVersion[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, type, version, content, effective_from as "effectiveFrom"
       FROM terms_version ORDER BY effective_from DESC
    `);
    return result as any[];
  }

  async findAcceptanceProofs(versionId?: string): Promise<AcceptanceProof[]> {
    if (versionId) {
      const result = await this.prisma.$queryRaw(sql`
        SELECT id, user_id as "userId", terms_version_id as "termsVersionId", accepted_at as "acceptedAt"
         FROM acceptance_proof WHERE terms_version_id = ${versionId} ORDER BY accepted_at DESC
      `);
      return result as any[];
    }
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, user_id as "userId", terms_version_id as "termsVersionId", accepted_at as "acceptedAt"
       FROM acceptance_proof ORDER BY accepted_at DESC
    `);
    return result as any[];
  }

  async findIncidents(): Promise<Incident[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, title, description, severity, status, reported_at as "reportedAt", resolved_at as "resolvedAt"
       FROM incident ORDER BY reported_at DESC
    `);
    return result as any[];
  }

  async findProviders(): Promise<Provider[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, name, hosting_country as "hostingCountry", service
       FROM provider ORDER BY name
    `);
    return result as any[];
  }

  async createIncident(data: CreateIncidentInput): Promise<Incident> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO incident (title, description, severity, status, reported_at)
      VALUES (${data.title}, ${data.description}, ${data.severity}, 'ouvert', NOW())
      RETURNING id, title, description, severity, status, reported_at as "reportedAt", resolved_at as "resolvedAt"
    `);
    return (result as any[])[0];
  }

  private mapToDomain(record: any): ComplianceRequest {
    return {
      id: record.id,
      type: record.type,
      requesterId: record.requesterId,
      requesterEmail: record.requesterEmail,
      status: record.status,
      motif: record.motif,
      identityVerified: record.identityVerified,
      executedAt: record.executedAt,
      proofOfExecution: record.proofOfExecution,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
