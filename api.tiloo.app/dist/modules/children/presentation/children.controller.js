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
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ChildService } from '../application/child.service.js';
import { ChildDto, CreateChildDto, UpdateChildDto, } from './dtos/child.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let ChildrenController = class ChildrenController {
    childService;
    constructor(childService) {
        this.childService = childService;
    }
    async list(req) {
        const children = await this.childService.listByFamily(req.user.familyId);
        return children.map((c) => this.toDto(c));
    }
    async create(req, dto) {
        const child = await this.childService.create({
            familyId: req.user.familyId,
            pseudonym: dto.pseudonym,
            avatar: dto.avatar,
            ageBand: dto.ageBand,
            language: dto.language ?? 'fr',
        });
        return this.toDto(child);
    }
    async getById(childId) {
        const child = await this.childService.getById(childId);
        return this.toDto(child);
    }
    async update(childId, dto) {
        const child = await this.childService.update(childId, {
            pseudonym: dto.pseudonym,
            avatar: dto.avatar,
            ageBand: dto.ageBand,
            language: dto.language,
            isActive: dto.isActive,
        });
        return this.toDto(child);
    }
    async remove(childId) {
        await this.childService.remove(childId);
    }
    toDto(child) {
        return {
            id: child.id,
            pseudonym: child.pseudonym,
            avatar: child.avatar,
            ageBand: child.ageBand,
            language: child.language,
            profileCode: child.profileCode,
            isActive: child.isActive,
            createdAt: child.createdAt,
            updatedAt: child.updatedAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List children' }),
    ApiResponse({ status: 200, type: [ChildDto] }),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "list", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Create child profile' }),
    ApiResponse({ status: 201, type: ChildDto }),
    __param(0, Request()),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateChildDto]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "create", null);
__decorate([
    Get(':childId'),
    ApiOperation({ summary: 'Get child by ID' }),
    ApiResponse({ status: 200, type: ChildDto }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "getById", null);
__decorate([
    Patch(':childId'),
    ApiOperation({ summary: 'Update child' }),
    ApiResponse({ status: 200, type: ChildDto }),
    __param(0, Param('childId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateChildDto]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "update", null);
__decorate([
    Delete(':childId'),
    ApiOperation({ summary: 'Delete child profile' }),
    ApiResponse({ status: 200, description: 'Deleted' }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "remove", null);
ChildrenController = __decorate([
    ApiTags('children'),
    Controller('api/v1/children'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [ChildService])
], ChildrenController);
export { ChildrenController };
//# sourceMappingURL=children.controller.js.map