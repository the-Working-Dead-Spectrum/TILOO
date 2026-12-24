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
import { Controller, Get, Post, Body, Query, UseGuards, Request, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from '../application/audit.service.js';
import { AuditEntryDto, AuditFilterDto, CreateAuditEntryDto } from './dtos/audit.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let AuditController = class AuditController {
    auditService;
    constructor(auditService) {
        this.auditService = auditService;
    }
    async findAll(filter) {
        const entries = await this.auditService.findAll({
            familyId: filter.familyId,
            guardianId: filter.guardianId,
            action: filter.action,
            startDate: filter.startDate ? new Date(filter.startDate) : undefined,
            endDate: filter.endDate ? new Date(filter.endDate) : undefined,
            limit: filter.limit,
            offset: filter.offset,
        });
        return entries.map((e) => this.toDto(e));
    }
    async create(dto, req) {
        const entry = await this.auditService.create({
            familyId: dto.familyId,
            guardianId: dto.guardianId ?? req.user.sub,
            action: dto.action,
            entity: dto.entity,
            entityId: dto.entityId,
            details: dto.details,
        });
        return this.toDto(entry);
    }
    toDto(entry) {
        return {
            id: entry.id,
            familyId: entry.familyId,
            guardianId: entry.guardianId,
            action: entry.action,
            entity: entry.entity,
            entityId: entry.entityId,
            details: entry.details,
            createdAt: entry.createdAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List audit entries' }),
    ApiResponse({ status: 200, type: [AuditEntryDto] }),
    __param(0, Query(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [AuditFilterDto]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "findAll", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Create audit entry' }),
    ApiResponse({ status: 201, type: AuditEntryDto }),
    __param(0, Body(new ValidationPipe())),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateAuditEntryDto, Object]),
    __metadata("design:returntype", Promise)
], AuditController.prototype, "create", null);
AuditController = __decorate([
    ApiTags('audit'),
    Controller('api/v1/audit'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [AuditService])
], AuditController);
export { AuditController };
//# sourceMappingURL=audit.controller.js.map