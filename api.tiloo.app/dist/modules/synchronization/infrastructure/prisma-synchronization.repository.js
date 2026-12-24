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
let PrismaSyncEventRepository = class PrismaSyncEventRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'sync_event');
    }
    async findByDevice(deviceId) {
        return this.findMany({ where: { deviceId } });
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    async markProcessed(id) {
        await this.update({ where: { id }, data: { processedAt: new Date() } });
    }
    async findUnprocessed() {
        return this.findMany({ where: { processedAt: null } });
    }
    mapToDomain(record) {
        return {
            id: record.id,
            deviceId: record.deviceId,
            type: record.type,
            occurredAt: record.occurredAt,
            schemaVersion: record.schemaVersion,
            payload: record.payload,
            processedAt: record.processedAt,
            createdAt: record.createdAt,
        };
    }
};
PrismaSyncEventRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaSyncEventRepository);
export { PrismaSyncEventRepository };
let PrismaOutboxRepository = class PrismaOutboxRepository extends BaseRepository {
    constructor() {
        super(new Pool({ connectionString: process.env.DATABASE_URL }), 'outbox');
    }
    async findUnpublished() {
        return this.findMany({ where: { published: false } });
    }
    async markPublished(id) {
        await this.update({ where: { id }, data: { published: true, publishedAt: new Date() } });
    }
    async create(data) {
        const record = await this.create({ data });
        return this.mapToDomain(record);
    }
    mapToDomain(record) {
        return {
            id: record.id,
            aggregateType: record.aggregateType,
            aggregateId: record.aggregateId,
            type: record.type,
            payload: record.payload,
            published: record.published,
            publishedAt: record.publishedAt,
            createdAt: record.createdAt,
        };
    }
};
PrismaOutboxRepository = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], PrismaOutboxRepository);
export { PrismaOutboxRepository };
//# sourceMappingURL=prisma-synchronization.repository.js.map