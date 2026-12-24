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
let PrismaAppRuleRepository = class PrismaAppRuleRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'app_rule');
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
    async createInstalledApp(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async upsert(data) {
        const record = await this.upsert({
            where: { deviceId: data.deviceId, packageName: data.packageName },
            update: { appName: data.appName, isLaunchable: data.isLaunchable, lastSeenAt: new Date() },
            create: data,
        });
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
            policyId: record.policyId,
            childId: record.childId,
            appName: record.appName,
            packageName: record.packageName,
            state: record.state,
            dailyLimit: record.dailyLimit,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        };
    }
};
PrismaAppRuleRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaAppRuleRepository);
export { PrismaAppRuleRepository };
let PrismaInstalledAppRepository = class PrismaInstalledAppRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'installed_app');
    }
    async findByDevice(deviceId) {
        return this.findMany({ where: { deviceId } });
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async upsert(data) {
        const record = await this.upsert({
            where: { deviceId: data.deviceId, packageName: data.packageName },
            update: { appName: data.appName, isLaunchable: data.isLaunchable, lastSeenAt: new Date() },
            create: data,
        });
        return this.mapToDomain(record);
    }
    mapToDomain(record) {
        return {
            id: record.id,
            deviceId: record.deviceId,
            appName: record.appName,
            packageName: record.packageName,
            isLaunchable: record.isLaunchable,
            firstSeenAt: record.firstSeenAt,
            lastSeenAt: record.lastSeenAt,
        };
    }
};
PrismaInstalledAppRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaInstalledAppRepository);
export { PrismaInstalledAppRepository };
//# sourceMappingURL=prisma-application.repository.js.map