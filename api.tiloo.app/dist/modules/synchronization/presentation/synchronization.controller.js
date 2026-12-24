var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Post, Patch, Body, Param, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SynchronizationService } from '../application/synchronization.service.js';
import { SyncEventDto, CreateSyncEventDto, OutboxDto, CreateOutboxDto, } from './dtos/synchronization.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let SynchronizationController = class SynchronizationController {
    synchronizationService;
    constructor(synchronizationService) {
        this.synchronizationService = synchronizationService;
    }
    async listEvents(deviceId) {
        const events = await this.synchronizationService.listEventsByDevice(deviceId);
        return events.map((e) => this.toEventDto(e));
    }
    async createEvent(dto) {
        const event = await this.synchronizationService.createEvent({
            deviceId: dto.deviceId,
            type: dto.type,
            occurredAt: new Date(dto.occurredAt),
            schemaVersion: dto.schemaVersion,
            payload: dto.payload,
        });
        return this.toEventDto(event);
    }
    async markProcessed(eventId) {
        await this.synchronizationService.markEventProcessed(eventId);
    }
    async getUnpublished() {
        const entries = await this.synchronizationService.getUnpublishedOutbox();
        return entries.map((e) => this.toOutboxDto(e));
    }
    async createOutbox(dto) {
        const entry = await this.synchronizationService.createOutboxEntry({
            aggregateType: dto.aggregateType,
            aggregateId: dto.aggregateId,
            type: dto.type,
            payload: dto.payload,
        });
        return this.toOutboxDto(entry);
    }
    async markPublished(outboxId) {
        await this.synchronizationService.markOutboxPublished(outboxId);
    }
    toEventDto(event) {
        return {
            id: event.id,
            deviceId: event.deviceId,
            type: event.type,
            occurredAt: event.occurredAt,
            schemaVersion: event.schemaVersion,
            payload: event.payload,
            processedAt: event.processedAt,
            createdAt: event.createdAt,
        };
    }
    toOutboxDto(entry) {
        return {
            id: entry.id,
            aggregateType: entry.aggregateType,
            aggregateId: entry.aggregateId,
            type: entry.type,
            payload: entry.payload,
            published: entry.published,
            publishedAt: entry.publishedAt,
            createdAt: entry.createdAt,
        };
    }
};
__decorate([
    Get('events/:deviceId'),
    ApiOperation({ summary: 'List sync events for device' }),
    ApiResponse({ status: 200, type: [SyncEventDto] }),
    __param(0, Param('deviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SynchronizationController.prototype, "listEvents", null);
__decorate([
    Post('events'),
    ApiOperation({ summary: 'Create sync event' }),
    ApiResponse({ status: 201, type: SyncEventDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateSyncEventDto]),
    __metadata("design:returntype", Promise)
], SynchronizationController.prototype, "createEvent", null);
__decorate([
    Patch('events/:eventId/processed'),
    ApiOperation({ summary: 'Mark event as processed' }),
    ApiResponse({ status: 200, description: 'Marked' }),
    __param(0, Param('eventId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SynchronizationController.prototype, "markProcessed", null);
__decorate([
    Get('outbox/unpublished'),
    ApiOperation({ summary: 'Get unpublished outbox entries' }),
    ApiResponse({ status: 200, type: [OutboxDto] }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SynchronizationController.prototype, "getUnpublished", null);
__decorate([
    Post('outbox'),
    ApiOperation({ summary: 'Create outbox entry' }),
    ApiResponse({ status: 201, type: OutboxDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateOutboxDto]),
    __metadata("design:returntype", Promise)
], SynchronizationController.prototype, "createOutbox", null);
__decorate([
    Patch('outbox/:outboxId/published'),
    ApiOperation({ summary: 'Mark outbox entry as published' }),
    ApiResponse({ status: 200, description: 'Marked' }),
    __param(0, Param('outboxId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SynchronizationController.prototype, "markPublished", null);
SynchronizationController = __decorate([
    ApiTags('synchronization'),
    Controller('api/v1/sync'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [SynchronizationService])
], SynchronizationController);
export { SynchronizationController };
//# sourceMappingURL=synchronization.controller.js.map