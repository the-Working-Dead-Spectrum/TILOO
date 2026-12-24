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
let PrismaNotificationRepository = class PrismaNotificationRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'notification');
    }
    async findByGuardian(guardianId) {
        const records = await this.findMany({ where: { guardianId } });
        return records.map((r) => this.mapToDomain(r));
    }
    async findByDevice(deviceId) {
        const records = await this.findMany({ where: { deviceId } });
        return records.map((r) => this.mapToDomain(r));
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async markRead(id) {
        await BaseRepository.prototype.update.call(this, { where: { id }, data: { isRead: true } });
    }
    mapToDomain(record) {
        return {
            id: record.id,
            guardianId: record.guardian_id,
            deviceId: record.device_id,
            type: record.type,
            title: record.title,
            body: record.body,
            isRead: record.is_read,
            createdAt: record.created_at,
        };
    }
};
PrismaNotificationRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaNotificationRepository);
export { PrismaNotificationRepository };
let PrismaPushTokenRepository = class PrismaPushTokenRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'push_token');
    }
    async findByDevice(deviceId) {
        const record = await this.findUnique({ where: { deviceId } });
        if (!record)
            return null;
        return this.mapToDomain(record);
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async delete(deviceId) {
        await BaseRepository.prototype.delete.call(this, { where: { deviceId } });
    }
    mapToDomain(record) {
        return {
            id: record.id,
            deviceId: record.device_id,
            token: record.token,
            createdAt: record.created_at,
        };
    }
};
PrismaPushTokenRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaPushTokenRepository);
export { PrismaPushTokenRepository };
//# sourceMappingURL=prisma-notifications.repository.js.map