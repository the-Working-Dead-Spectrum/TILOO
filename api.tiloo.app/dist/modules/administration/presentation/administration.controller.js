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
import { Controller, Get, Patch, Query, Param, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdministrationService } from '../application/administration.service.js';
import { FamilyDto, AdminFamilyFilterDto, AuditLogDto, AdminAuditFilterDto, } from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let AdministrationController = class AdministrationController {
    administrationService;
    constructor(administrationService) {
        this.administrationService = administrationService;
    }
    async findAllFamilies(filter) {
        const families = await this.administrationService.findAllFamilies({
            search: filter.search,
            isSuspended: filter.isSuspended,
        });
        return families.map((f) => this.toFamilyDto(f));
    }
    async suspendFamily(familyId) {
        await this.administrationService.suspendFamily(familyId);
    }
    async findAuditLogs(filter) {
        const logs = await this.administrationService.findAuditLogs({
            familyId: filter.familyId,
            guardianId: filter.guardianId,
            action: filter.action,
            startDate: filter.startDate,
            endDate: filter.endDate,
        });
        return logs.map((l) => this.toAuditLogDto(l));
    }
    toFamilyDto(family) {
        return {
            id: family.id,
            name: family.name,
            timezone: family.timezone,
            isSuspended: family.isSuspended,
            createdAt: family.createdAt,
            updatedAt: family.updatedAt,
        };
    }
    toAuditLogDto(log) {
        return {
            id: log.id,
            familyId: log.familyId,
            guardianId: log.guardianId,
            action: log.action,
            entity: log.entity,
            entityId: log.entityId,
            details: log.details,
            createdAt: log.createdAt,
        };
    }
};
__decorate([
    Get('families'),
    ApiOperation({ summary: 'Search families' }),
    ApiResponse({ status: 200, type: [FamilyDto] }),
    __param(0, Query(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [AdminFamilyFilterDto]),
    __metadata("design:returntype", Promise)
], AdministrationController.prototype, "findAllFamilies", null);
__decorate([
    Patch('families/:familyId/suspend'),
    ApiOperation({ summary: 'Suspend a family' }),
    ApiResponse({ status: 200, description: 'Suspended' }),
    __param(0, Param('familyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdministrationController.prototype, "suspendFamily", null);
__decorate([
    Get('audit'),
    ApiOperation({ summary: 'Get audit logs' }),
    ApiResponse({ status: 200, type: [AuditLogDto] }),
    __param(0, Query(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [AdminAuditFilterDto]),
    __metadata("design:returntype", Promise)
], AdministrationController.prototype, "findAuditLogs", null);
AdministrationController = __decorate([
    ApiTags('administration'),
    Controller('api/v1/admin'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [AdministrationService])
], AdministrationController);
export { AdministrationController };
//# sourceMappingURL=administration.controller.js.map