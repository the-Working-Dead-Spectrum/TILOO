import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  ContentRepository,
  ContentItem,
  ContentFilter,
  CreateContentInput,
  UpdateContentInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaContentRepository implements ContentRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(filters: ContentFilter): Promise<ContentItem[]> {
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
    if (filters.language) {
      conditions.push(`language = $${paramIndex++}`);
      values.push(filters.language);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;
    values.push(limit, offset);

    const result = await this.pool.query(
      `SELECT id, title, description, category, age_band as "ageBand", language, url,
              rights_proof as "rightsProof", status, preview_url as "previewUrl",
              created_at as "createdAt", updated_at as "updatedAt",
              published_at as "publishedAt", withdrawn_at as "withdrawnAt"
       FROM educational_content${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      values,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<ContentItem | null> {
    const result = await this.pool.query(
      `SELECT id, title, description, category, age_band as "ageBand", language, url,
              rights_proof as "rightsProof", status, preview_url as "previewUrl",
              created_at as "createdAt", updated_at as "updatedAt",
              published_at as "publishedAt", withdrawn_at as "withdrawnAt"
       FROM educational_content WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateContentInput): Promise<ContentItem> {
    const result = await this.pool.query(
      `INSERT INTO educational_content (title, description, category, age_band, language, url, rights_proof, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'brouillon', NOW(), NOW())
       RETURNING id, title, description, category, age_band as "ageBand", language, url,
                 rights_proof as "rightsProof", status, preview_url as "previewUrl",
                 created_at as "createdAt", updated_at as "updatedAt",
                 published_at as "publishedAt", withdrawn_at as "withdrawnAt"`,
      [data.title, data.description, data.category, data.ageBand, data.language, data.url, data.rightsProof],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateContentInput): Promise<ContentItem> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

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

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      setClause.push(`${dbField} = $${paramIndex++}`);
      values.push(value);
    }

    setClause.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE educational_content SET ${setClause.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, title, description, category, age_band as "ageBand", language, url,
                 rights_proof as "rightsProof", status, preview_url as "previewUrl",
                 created_at as "createdAt", updated_at as "updatedAt",
                 published_at as "publishedAt", withdrawn_at as "withdrawnAt"`,
      values,
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.pool.query(`DELETE FROM educational_content WHERE id = $1`, [id]);
  }

  async publish(id: string, _userId: string): Promise<ContentItem> {
    const result = await this.pool.query(
      `UPDATE educational_content SET status = 'publie', published_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND status != 'retire'
       RETURNING id, title, description, category, age_band as "ageBand", language, url,
                 rights_proof as "rightsProof", status, preview_url as "previewUrl",
                 created_at as "createdAt", updated_at as "updatedAt",
                 published_at as "publishedAt", withdrawn_at as "withdrawnAt"`,
      [id],
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
  }

  async withdraw(id: string, _userId: string): Promise<ContentItem> {
    const result = await this.pool.query(
      `UPDATE educational_content SET status = 'retire', withdrawn_at = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING id, title, description, category, age_band as "ageBand", language, url,
                 rights_proof as "rightsProof", status, preview_url as "previewUrl",
                 created_at as "createdAt", updated_at as "updatedAt",
                 published_at as "publishedAt", withdrawn_at as "withdrawnAt"`,
      [id],
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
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
