import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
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
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: SiteFilter): Promise<Site[]> {
    const conditions: any[] = [];
    if (filters.status) {
      conditions.push(sql`status = ${filters.status}`);
    }
    if (filters.ageBand) {
      conditions.push(sql`age_band = ${filters.ageBand}`);
    }
    if (filters.category) {
      conditions.push(sql`category = ${filters.category}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, name, url, age_band as "ageBand", category, status,
              (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM sites s ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<Site | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, name, url, age_band as "ageBand", category, status,
              (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM sites s WHERE s.id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  async create(data: CreateSiteInput): Promise<Site> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO sites AS s (name, url, age_band, category, status, created_at, updated_at)
      VALUES (${data.name}, ${data.url}, ${data.ageBand}, ${data.category}, 'propose', NOW(), NOW())
      RETURNING id, name, url, age_band as "ageBand", category, status,
                (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
                created_at as "createdAt", updated_at as "updatedAt"
    `);
    return this.mapToDomain((result as any[])[0]);
  }

  async update(id: string, data: UpdateSiteInput): Promise<Site> {
    const setParts: any[] = [];

    const fieldMap: Record<string, string> = {
      name: 'name',
      url: 'url',
      ageBand: 'age_band',
      category: 'category',
      status: 'status',
    };

    for (const [key, value] of Object.entries(data ?? {})) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      // Valeur paramétrée (pas d'interpolation brute): protection contre l'injection SQL.
      setParts.push(sql`${sql.raw(dbField)} = ${value}`);
    }

    setParts.push(sql.raw(`updated_at = NOW()`));

    const result = await this.prisma.$queryRaw(sql`
      UPDATE sites AS s SET ${sql.join(setParts, ', ')}
      WHERE id = ${id}
      RETURNING id, name, url, age_band as "ageBand", category, status,
                (SELECT COUNT(*) FROM site_report WHERE site_id = s.id) as "reportCount",
                created_at as "createdAt", updated_at as "updatedAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.$executeRaw(sql`
      DELETE FROM sites WHERE id = ${id}
    `);
  }

  async findReports(filters: SiteReportFilter): Promise<SiteReport[]> {
    const conditions: any[] = [];
    if (filters.siteId) {
      conditions.push(sql`site_id = ${filters.siteId}`);
    }
    if (filters.status) {
      conditions.push(sql`status = ${filters.status}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, site_id as "siteId", reporter_id as "reporterId", reason, status,
              created_at as "createdAt", processed_at as "processedAt"
       FROM site_report ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToReportDomain(r));
  }

  async processReport(reportId: string, status: 'traite' | 'rejete', _userId: string): Promise<SiteReport> {
    const result = await this.prisma.$queryRaw(sql`
      UPDATE site_report SET status = ${status}, processed_at = NOW() WHERE id = ${reportId}
      RETURNING id, site_id as "siteId", reporter_id as "reporterId", reason, status,
                created_at as "createdAt", processed_at as "processedAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToReportDomain(rows[0]);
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
