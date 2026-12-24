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
let PrismaFamilyRepository = class PrismaFamilyRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'family');
    }
    async findById(id) {
        const record = await this.findUnique({ where: { id } });
        if (!record)
            return null;
        return this.mapToDomain(record);
    }
    async findByGuardian(guardianId) {
        const records = await this.findMany({ where: { guardianId }, take: 1 });
        if (!records || records.length === 0)
            return null;
        return this.mapToDomain(records[0]);
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async update(args) {
        const record = await BaseRepository.prototype.update.call(this, args);
        return this.mapToDomain(record);
    }
    mapToDomain(record) {
        return {
            id: record.id,
            name: record.name,
            timezone: record.timezone,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        };
    }
};
PrismaFamilyRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaFamilyRepository);
export { PrismaFamilyRepository };
//# sourceMappingURL=prisma-family.repository.js.map