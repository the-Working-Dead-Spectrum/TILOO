import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  SiteRepository,
  Site,
  SiteFilter,
  CreateSiteInput,
  UpdateSiteInput,
  SiteReport,
  SiteReportFilter,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaSiteRepository implements SiteRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(filters: SiteFilter): Promise<Site[]> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.status) {
      conditions.push(`status = $${paramIndex++}`);
      values.push(filters.status);
    }
    if (filters.ageBand) {
      conditions.push(`age_band = $${paramIndex++}`);
      values.push(filters.ageBand);
    }
    if (filters.category) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(filters.category);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;
    values.push(limit, offset);

    const result = await this.pool.query(
      `SELECT id, name, url, age_band as "ageBand", category, status,
              (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM site s${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      values,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<Site | null> {
    const result = await this.pool.query(
      `SELECT id, name, url, age_band as "ageBand", category, status,
              (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM site s WHERE s.id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateSiteInput): Promise<Site> {
    const result = await this.pool.query(
      `INSERT INTO site (name, url, age_band, category, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'propose', NOW(), NOW())
       RETURNING id, name, url, age_band as "ageBand", category, status,
                 (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      [data.name, data.url, data.ageBand, data.category],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateSiteInput): Promise<Site> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      name: 'name',
      url: 'url',
      ageBand: 'age_band',
      category: 'category',
      status: 'status',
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
      `UPDATE site SET ${setClause.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, name, url, age_band as "ageBand", category, status,
                 (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.pool.query(`DELETE FROM site WHERE id = $1`, [id]);
  }

  async findReports(filters: SiteReportFilter): Promise<SiteReport[]> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.siteId) {
      conditions.push(`site_id = $${paramIndex++}`);
      values.push(filters.siteId);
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
      `SELECT id, site_id as "siteId", reporter_id as "reporterId", reason, status,
              created_at as "createdAt", processed_at as "processedAt"
       FROM site_report${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      values,
    );
    return result.rows.map((r: any) => this.mapToReportDomain(r));
  }

  async processReport(reportId: string, status: 'traite' | 'rejete', _userId: string): Promise<SiteReport> {
    const result = await this.pool.query(
      `UPDATE site_report SET status = $1, processed_at = NOW() WHERE id = $2
       RETURNING id, site_id as "siteId", reporter_id as "reporterId", reason, status,
                 created_at as "createdAt", processed_at as "processedAt"`,
      [status, reportId],
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToReportDomain(result.rows[0]);
  }

  private mapToDomain(record: any): Site {
    return {
      id: record.id,
      name: record.name,
      url: record.url,
      ageBand: record.ageBand,
      category: record.category,
      status: record.status,
      reportCount: parseInt(record.reportCount, 10) || 0,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private mapToReportDomain(record: any): SiteReport {
    return {
      id: record.id,
      siteId: record.siteId,
      reporterId: record.reporterId,
      reason: record.reason,
      status: record.status,
      createdAt: record.createdAt,
      processedAt: record.processedAt,
    };
  }
}
