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
import { Controller, Get, Patch, Body, UseGuards, Request, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FamilyService } from '../application/family.service.js';
import { FamilyDto, UpdateFamilyDto } from './dtos/family.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let FamilyController = class FamilyController {
    familyService;
    constructor(familyService) {
        this.familyService = familyService;
    }
    async getCurrent(req) {
        const family = await this.familyService.getCurrent(req.user.sub);
        return {
            id: family.id,
            name: family.name,
            timezone: family.timezone,
            createdAt: family.createdAt,
            updatedAt: family.updatedAt,
        };
    }
    async update(req, dto) {
        const family = await this.familyService.getCurrent(req.user.sub);
        const updated = await this.familyService.update(family.id, dto);
        return {
            id: updated.id,
            name: updated.name,
            timezone: updated.timezone,
            createdAt: updated.createdAt,
            updatedAt: updated.updatedAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'Get current family' }),
    ApiResponse({ status: 200, type: FamilyDto }),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FamilyController.prototype, "getCurrent", null);
__decorate([
    Patch(),
    ApiOperation({ summary: 'Update family' }),
    ApiResponse({ status: 200, type: FamilyDto }),
    __param(0, Request()),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, UpdateFamilyDto]),
    __metadata("design:returntype", Promise)
], FamilyController.prototype, "update", null);
FamilyController = __decorate([
    ApiTags('families'),
    Controller('api/v1/family'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [FamilyService])
], FamilyController);
export { FamilyController };
//# sourceMappingURL=family.controller.js.map