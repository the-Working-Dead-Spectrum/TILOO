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
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
let PrismaAdminRepository = class PrismaAdminRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'family');
    }
    async findAllFamilies(filters) {
        const where = {};
        if (filters.search) {
            where.name = { contains: filters.search };
        }
        if (filters.isSuspended !== undefined) {
            where.isSuspended = filters.isSuspended;
        }
        const records = await this.findMany({ where });
        return records.map((r) => this.mapToFamily(r));
    }
    async suspendFamily(familyId) {
        await this.update({ where: { id: familyId }, data: { isSuspended: true } });
    }
    async findAuditLogs(filters) {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        const conditions = [];
        const values = [];
        let paramIndex = 1;
        if (filters.familyId) {
            conditions.push(`family_id = $${paramIndex++}`);
            values.push(filters.familyId);
        }
        if (filters.guardianId) {
            conditions.push(`guardian_id = $${paramIndex++}`);
            values.push(filters.guardianId);
        }
        if (filters.action) {
            conditions.push(`action = $${paramIndex++}`);
            values.push(filters.action);
        }
        if (filters.startDate) {
            conditions.push(`created_at >= $${paramIndex++}`);
            values.push(filters.startDate);
        }
        if (filters.endDate) {
            conditions.push(`created_at <= $${paramIndex++}`);
            values.push(filters.endDate);
        }
        const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
        const text = `SELECT * FROM audit_log${whereClause} ORDER BY created_at DESC`;
        const result = await pool.query(text, values);
        await pool.end();
        return result.rows.map((r) => this.mapToAuditLog(r));
    }
    mapToFamily(record) {
        return {
            id: record.id,
            name: record.name,
            timezone: record.timezone,
            isSuspended: record.is_suspended,
            createdAt: record.created_at,
            updatedAt: record.updated_at,
        };
    }
    mapToAuditLog(record) {
        return {
            id: record.id,
            familyId: record.family_id,
            guardianId: record.guardian_id,
            action: record.action,
            entity: record.entity,
            entityId: record.entity_id,
            details: record.details,
            createdAt: record.created_at,
        };
    }
};
PrismaAdminRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaAdminRepository);
export { PrismaAdminRepository };
//# sourceMappingURL=prisma-administration.repository.js.map