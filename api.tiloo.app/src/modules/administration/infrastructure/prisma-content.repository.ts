import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
import type {
  ContentRepository,
  ContentItem,
  ContentFilter,
  CreateContentInput,
  UpdateContentInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaContentRepository implements ContentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: ContentFilter): Promise<ContentItem[]> {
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
    if (filters.language) {
      conditions.push(sql`language = ${filters.language}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, title, description, category, age_band as "ageBand", language, url,
              rights_proof as "rightsProof", status, preview_url as "previewUrl",
              created_at as "createdAt", updated_at as "updatedAt",
              published_at as "publishedAt", withdrawn_at as "withdrawnAt"
       FROM educational_content ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<ContentItem | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, title, description, category, age_band as "ageBand", language, url,
              rights_proof as "rightsProof", status, preview_url as "previewUrl",
              created_at as "createdAt", updated_at as "updatedAt",
              published_at as "publishedAt", withdrawn_at as "withdrawnAt"
       FROM educational_content WHERE id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  async create(data: CreateContentInput): Promise<ContentItem> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO educational_content (title, description, category, age_band, language, url, rights_proof, status, created_at, updated_at)
      VALUES (${data.title}, ${data.description}, ${data.category}, ${data.ageBand}, ${data.language}, ${data.url}, ${data.rightsProof}, 'brouillon', NOW(), NOW())
      RETURNING id, title, description, category, age_band as "ageBand", language, url,
                rights_proof as "rightsProof", status, preview_url as "previewUrl",
                created_at as "createdAt", updated_at as "updatedAt",
                published_at as "publishedAt", withdrawn_at as "withdrawnAt"
    `);
    return this.mapToDomain((result as any[])[0]);
  }

  async update(id: string, data: UpdateContentInput): Promise<ContentItem> {
    const setParts: any[] = [];

    const fieldMap: Record<string, string> = {
      title: 'title',
      description: 'description',
      category: 'category',
      ageBand: 'age_band',
      language: 'language',
      url: 'url',
      rightsProof: 'rights_proof',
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
      UPDATE educational_content SET ${sql.join(setParts, ', ')}
      WHERE id = ${id}
      RETURNING id, title, description, category, age_band as "ageBand", language, url,
                rights_proof as "rightsProof", status, preview_url as "previewUrl",
                created_at as "createdAt", updated_at as "updatedAt",
                published_at as "publishedAt", withdrawn_at as "withdrawnAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.$executeRaw(sql`
      DELETE FROM educational_content WHERE id = ${id}
    `);
  }

  async publish(id: string, _userId: string): Promise<ContentItem> {
    const result = await this.prisma.$queryRaw(sql`
      UPDATE educational_content SET status = 'publie', published_at = NOW(), updated_at = NOW()
      WHERE id = ${id} AND status != 'retire'
      RETURNING id, title, description, category, age_band as "ageBand", language, url,
                rights_proof as "rightsProof", status, preview_url as "previewUrl",
                created_at as "createdAt", updated_at as "updatedAt",
                published_at as "publishedAt", withdrawn_at as "withdrawnAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  async withdraw(id: string, _userId: string): Promise<ContentItem> {
    const result = await this.prisma.$queryRaw(sql`
      UPDATE educational_content SET status = 'retire', withdrawn_at = NOW(), updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, title, description, category, age_band as "ageBand", language, url,
                rights_proof as "rightsProof", status, preview_url as "previewUrl",
                created_at as "createdAt", updated_at as "updatedAt",
                published_at as "publishedAt", withdrawn_at as "withdrawnAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  private mapToDomain(record: any): ContentItem {
    return {
      id: record.id,
      title: record.title,
      description: record.description,
      category: record.category,
      ageBand: record.ageBand,
      language: record.language,
      url: record.url,
      rightsProof: record.rightsProof,
      status: record.status,
      previewUrl: record.previewUrl,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      publishedAt: record.publishedAt,
      withdrawnAt: record.withdrawnAt,
    };
  }
}
