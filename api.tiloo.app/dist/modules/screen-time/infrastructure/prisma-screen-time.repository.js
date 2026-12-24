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
let PrismaTimeGrantRepository = class PrismaTimeGrantRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'time_grant');
    }
    async findByChild(childId) {
        return this.findMany({ where: { childId } });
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
            childId: record.childId,
            grantedBy: record.grantedBy,
            minutes: record.minutes,
            expiresAt: record.expiresAt,
            isUsed: record.isUsed,
            createdAt: record.createdAt,
        };
    }
};
PrismaTimeGrantRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaTimeGrantRepository);
export { PrismaTimeGrantRepository };
let PrismaUsageSessionRepository = class PrismaUsageSessionRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'usage_session');
    }
    async findByChild(childId) {
        return this.findMany({ where: { childId } });
    }
    async findByDevice(deviceId) {
        return this.findMany({ where: { deviceId } });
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
            childId: record.childId,
            deviceId: record.deviceId,
            appName: record.appName,
            startAt: record.startAt,
            endAt: record.endAt,
            duration: record.duration,
            createdAt: record.createdAt,
        };
    }
};
PrismaUsageSessionRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaUsageSessionRepository);
export { PrismaUsageSessionRepository };
//# sourceMappingURL=prisma-screen-time.repository.js.map