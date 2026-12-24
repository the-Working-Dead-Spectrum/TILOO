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
let PrismaPolicyRepository = class PrismaPolicyRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'policy');
    }
    async findCurrentByChild(childId) {
        const records = await this.findMany({ where: { childId, status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1 });
        if (!records || records.length === 0)
            return null;
        return this.mapToDomain(records[0]);
    }
    async findById(id) {
        const record = await this.findUnique({ where: { id } });
        if (!record)
            return null;
        return this.mapToDomain(record);
    }
    async create(data) {
        const record = await this.create({ data: { ...data, version: 1 } });
        return this.mapToDomain(record);
    }
    async updateWithOptimisticLock(id, expectedVersion, data) {
        const record = await this.update({
            where: { id, version: expectedVersion },
            data: { ...(data.status !== undefined && { status: data.status }), version: { increment: 1 } },
        });
        return this.mapToDomain(record);
    }
    mapToDomain(record) {
        return {
            id: record.id,
            childId: record.childId,
            familyId: record.familyId,
            version: record.version,
            status: record.status,
            publishedAt: record.publishedAt,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        };
    }
};
PrismaPolicyRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaPolicyRepository);
export { PrismaPolicyRepository };
//# sourceMappingURL=prisma-policy.repository.js.map