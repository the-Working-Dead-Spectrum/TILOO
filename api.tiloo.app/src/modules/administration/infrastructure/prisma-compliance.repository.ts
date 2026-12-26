import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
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
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(filters: ComplianceRequestFilter): Promise<ComplianceRequest[]> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.type) {
      conditions.push(`type = $${paramIndex++}`);
      values.push(filters.type);
    }
    if (filters.status) {
      conditions.push(`status = $${paramIndex++}`);
      values.push(filters.status);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;
    values.push(limit, offset);

    const result = await this.pool.query(
      `SELECT id, type, requester_id as "requesterId", requester_email as "requesterEmail",
              status, motif, identity_verified as "identityVerified",
              executed_at as "executedAt", proof_of_execution as "proofOfExecution",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM compliance_request${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      values,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<ComplianceRequest | null> {
    const result = await this.pool.query(
      `SELECT id, type, requester_id as "requesterId", requester_email as "requesterEmail",
              status, motif, identity_verified as "identityVerified",
              executed_at as "executedAt", proof_of_execution as "proofOfExecution",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM compliance_request WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateComplianceRequestInput): Promise<ComplianceRequest> {
    const result = await this.pool.query(
      `INSERT INTO compliance_request (type, requester_id, requester_email, status, motif, identity_verified, created_at, updated_at)
       VALUES ($1, $2, $3, 'pending', $4, false, NOW(), NOW())
       RETURNING id, type, requester_id as "requesterId", requester_email as "requesterEmail",
                 status, motif, identity_verified as "identityVerified",
                 executed_at as "executedAt", proof_of_execution as "proofOfExecution",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      [data.type, data.requesterId, data.requesterEmail, data.motif],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateComplianceRequestInput): Promise<ComplianceRequest> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      status: 'status',
      identityVerified: 'identity_verified',
      executedAt: 'executed_at',
      proofOfExecution: 'proof_of_execution',
      motif: 'motif',
    };

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      setClause.push(`${dbField} = $${paramIndex++}`);
      values.push(value);
    }

    setClause.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE compliance_request SET ${setClause.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, type, requester_id as "requesterId", requester_email as "requesterEmail",
                 status, motif, identity_verified as "identityVerified",
                 executed_at as "executedAt", proof_of_execution as "proofOfExecution",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
  }

  async findRetentionPolicies(): Promise<RetentionPolicy[]> {
    const result = await this.pool.query(
      `SELECT data_type as "dataType", duration_days as "durationDays", last_purge_at as "lastPurgeAt"
       FROM retention_policy ORDER BY data_type`
    );
    return result.rows;
  }

  async findTermsVersions(): Promise<TermsVersion[]> {
    const result = await this.pool.query(
      `SELECT id, type, version, content, effective_from as "effectiveFrom"
       FROM terms_version ORDER BY effective_from DESC`
    );
    return result.rows;
  }

  async findAcceptanceProofs(versionId?: string): Promise<AcceptanceProof[]> {
    if (versionId) {
      const result = await this.pool.query(
        `SELECT id, user_id as "userId", terms_version_id as "termsVersionId", accepted_at as "acceptedAt"
         FROM acceptance_proof WHERE terms_version_id = $1 ORDER BY accepted_at DESC`,
        [versionId],
      );
      return result.rows;
    }
    const result = await this.pool.query(
      `SELECT id, user_id as "userId", terms_version_id as "termsVersionId", accepted_at as "acceptedAt"
       FROM acceptance_proof ORDER BY accepted_at DESC`
    );
    return result.rows;
  }

  async findIncidents(): Promise<Incident[]> {
    const result = await this.pool.query(
      `SELECT id, title, description, severity, status, reported_at as "reportedAt", resolved_at as "resolvedAt"
       FROM incident ORDER BY reported_at DESC`
    );
    return result.rows;
  }

  async findProviders(): Promise<Provider[]> {
    const result = await this.pool.query(
      `SELECT id, name, hosting_country as "hostingCountry", service
       FROM provider ORDER BY name`
    );
    return result.rows;
  }

  async createIncident(data: CreateIncidentInput): Promise<Incident> {
    const result = await this.pool.query(
      `INSERT INTO incident (title, description, severity, status, reported_at)
       VALUES ($1, $2, $3, 'ouvert', NOW())
       RETURNING id, title, description, severity, status, reported_at as "reportedAt", resolved_at as "resolvedAt"`,
      [data.title, data.description, data.severity],
    );
    return result.rows[0];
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
