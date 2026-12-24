import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type { ContentRepository, Content, ContentFilter, CreateContentInput, UpdateContentInput } from '../domain/interfaces.js';
import type { ContentProgressRepository, ContentProgress, CreateContentProgressInput, UpdateContentProgressInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaContentRepository implements ContentRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(filters: ContentFilter): Promise<Content[]> {
    const conditions: string[] = ['is_active = true'];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (filters.ageBand) {
      conditions.push(`age_band = $${paramIndex++}`);
      values.push(filters.ageBand);
    }
    if (filters.category) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(filters.category);
    }
    if (filters.lang) {
      conditions.push(`language = $${paramIndex++}`);
      values.push(filters.lang);
    }
    
    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const result = await this.pool.query(`SELECT * FROM content${whereClause}`, values);
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<Content | null> {
    const result = await this.pool.query('SELECT * FROM content WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateContentInput): Promise<Content> {
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data)
      .map((_, i) => `$${i + 1}`)
      .join(', ');
    const values = Object.values(data);
    const query = `INSERT INTO content (${fields}) VALUES (${placeholders}) RETURNING *`;
    const result = await this.pool.query(query, values);
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateContentInput): Promise<Content> {
    const setClause = Object.keys(data)
      .map((key, i) => `${key} = $${i + 1}`)
      .join(', ');
    const values = [...Object.values(data), id];
    const query = `UPDATE content SET ${setClause} WHERE id = $${values.length} RETURNING *`;
    const result = await this.pool.query(query, values);
    return this.mapToDomain(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.pool.query('DELETE FROM content WHERE id = $1', [id]);
  }

  private mapToDomain(record: any): Content {
    return {
      id: record.id,
      title: record.title,
      description: record.description,
      category: record.category,
      ageBand: record.age_band,
      language: record.language,
      url: record.url,
      rightsProof: record.rights_proof,
      isActive: record.is_active,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
    };
  }
}

@Injectable()
export class PrismaContentProgressRepository implements ContentProgressRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findByChildAndContent(childId: string, contentId: string): Promise<ContentProgress | null> {
    const result = await this.pool.query(
      'SELECT * FROM content_progress WHERE child_id = $1 AND content_id = $2',
      [childId, contentId]
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateContentProgressInput): Promise<ContentProgress> {
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data)
      .map((_, i) => `$${i + 1}`)
      .join(', ');
    const values = Object.values(data);
    const query = `INSERT INTO content_progress (${fields}) VALUES (${placeholders}) RETURNING *`;
    const result = await this.pool.query(query, values);
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateContentProgressInput): Promise<ContentProgress> {
    const setClause = Object.keys(data)
      .map((key, i) => `${key} = $${i + 1}`)
      .join(', ');
    const values = [...Object.values(data), id];
    const query = `UPDATE content_progress SET ${setClause} WHERE id = $${values.length} RETURNING *`;
    const result = await this.pool.query(query, values);
    return this.mapToDomain(result.rows[0]);
  }

  private mapToDomain(record: any): ContentProgress {
    return {
      id: record.id,
      childId: record.child_id,
      contentId: record.content_id,
      progress: record.progress,
      completedAt: record.completed_at,
      createdAt: record.created_at,
    };
  }
}
