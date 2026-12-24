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
import { Controller, Get, Put, Body, Param, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PolicyService } from '../application/policy.service.js';
import { PolicyDto } from './dtos/policy.dto.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let PoliciesController = class PoliciesController {
    policyService;
    constructor(policyService) {
        this.policyService = policyService;
    }
    async getCurrent(childId) {
        const policy = await this.policyService.getCurrentByChild(childId);
        return this.toDto(policy);
    }
    async update(childId, body) {
        const current = await this.policyService.getCurrentByChild(childId);
        if (body.version !== current.version) {
            throw new Error('Version mismatch');
        }
        const updated = await this.policyService.updatePolicy(current.id, current.version, { status: body.status });
        return this.toDto(updated);
    }
    toDto(policy) {
        return {
            id: policy.id,
            childId: policy.childId,
            familyId: policy.familyId,
            version: policy.version,
            status: policy.status,
            publishedAt: policy.publishedAt,
            createdAt: policy.createdAt,
            updatedAt: policy.updatedAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'Get current policy for child' }),
    ApiResponse({ status: 200, type: PolicyDto }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PoliciesController.prototype, "getCurrent", null);
__decorate([
    Put(),
    ApiOperation({ summary: 'Update policy with optimistic locking' }),
    ApiResponse({ status: 200, type: PolicyDto }),
    ApiResponse({ status: 409, description: 'Version conflict' }),
    __param(0, Param('childId')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PoliciesController.prototype, "update", null);
PoliciesController = __decorate([
    ApiTags('policies'),
    Controller('api/v1/children/:childId/policy'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [PolicyService])
], PoliciesController);
export { PoliciesController };
//# sourceMappingURL=policies.controller.js.map