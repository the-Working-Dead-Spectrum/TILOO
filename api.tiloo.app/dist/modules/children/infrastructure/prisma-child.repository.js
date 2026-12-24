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
let PrismaChildRepository = class PrismaChildRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'child');
    }
    async findById(id) {
        const record = await this.findUnique({ where: { id } });
        if (!record)
            return null;
        return this.mapToDomain(record);
    }
    async findByFamily(familyId) {
        return this.findMany({ where: { familyId } });
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async update(args) {
        const record = await BaseRepository.prototype.update.call(this, args);
        return this.mapToDomain(record);
    }
    async delete(id) {
        await this.delete({ where: { id } });
    }
    mapToDomain(record) {
        return {
            id: record.id,
            familyId: record.familyId,
            pseudonym: record.pseudonym,
            avatar: record.avatar,
            ageBand: record.ageBand,
            language: record.language,
            profileCode: record.profileCode,
            isActive: record.isActive,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        };
    }
};
PrismaChildRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaChildRepository);
export { PrismaChildRepository };
//# sourceMappingURL=prisma-child.repository.js.map