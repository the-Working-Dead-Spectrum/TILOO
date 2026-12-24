var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
let PrismaContentRepository = class PrismaContentRepository {
    pool;
    constructor() {
        this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
    }
    async findAll(filters) {
        const conditions = ['is_active = true'];
        const values = [];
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
        return result.rows.map((r) => this.mapToDomain(r));
    }
    async findById(id) {
        const result = await this.pool.query('SELECT * FROM content WHERE id = $1', [id]);
        if (result.rows.length === 0)
            return null;
        return this.mapToDomain(result.rows[0]);
    }
    async create(data) {
        const fields = Object.keys(data).join(', ');
        const placeholders = Object.keys(data)
            .map((_, i) => `$${i + 1}`)
            .join(', ');
        const values = Object.values(data);
        const query = `INSERT INTO content (${fields}) VALUES (${placeholders}) RETURNING *`;
        const result = await this.pool.query(query, values);
        return this.mapToDomain(result.rows[0]);
    }
    async update(id, data) {
        const setClause = Object.keys(data)
            .map((key, i) => `${key} = $${i + 1}`)
            .join(', ');
        const values = [...Object.values(data), id];
        const query = `UPDATE content SET ${setClause} WHERE id = $${values.length} RETURNING *`;
        const result = await this.pool.query(query, values);
        return this.mapToDomain(result.rows[0]);
    }
    async delete(id) {
        await this.pool.query('DELETE FROM content WHERE id = $1', [id]);
    }
    mapToDomain(record) {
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
};
PrismaContentRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaContentRepository);
export { PrismaContentRepository };
let PrismaContentProgressRepository = class PrismaContentProgressRepository {
    pool;
    constructor() {
        this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
    }
    async findByChildAndContent(childId, contentId) {
        const result = await this.pool.query('SELECT * FROM content_progress WHERE child_id = $1 AND content_id = $2', [childId, contentId]);
        if (result.rows.length === 0)
            return null;
        return this.mapToDomain(result.rows[0]);
    }
    async create(data) {
        const fields = Object.keys(data).join(', ');
        const placeholders = Object.keys(data)
            .map((_, i) => `$${i + 1}`)
            .join(', ');
        const values = Object.values(data);
        const query = `INSERT INTO content_progress (${fields}) VALUES (${placeholders}) RETURNING *`;
        const result = await this.pool.query(query, values);
        return this.mapToDomain(result.rows[0]);
    }
    async update(id, data) {
        const setClause = Object.keys(data)
            .map((key, i) => `${key} = $${i + 1}`)
            .join(', ');
        const values = [...Object.values(data), id];
        const query = `UPDATE content_progress SET ${setClause} WHERE id = $${values.length} RETURNING *`;
        const result = await this.pool.query(query, values);
        return this.mapToDomain(result.rows[0]);
    }
    mapToDomain(record) {
        return {
            id: record.id,
            childId: record.child_id,
            contentId: record.content_id,
            progress: record.progress,
            completedAt: record.completed_at,
            createdAt: record.created_at,
        };
    }
};
PrismaContentProgressRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaContentProgressRepository);
export { PrismaContentProgressRepository };
//# sourceMappingURL=prisma-education.repository.js.map