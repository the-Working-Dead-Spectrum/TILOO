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
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ScreenTimeService } from '../application/screen-time.service.js';
import { TimeGrantDto, CreateTimeGrantDto, UpdateTimeGrantDto, UsageSessionDto, CreateUsageSessionDto, } from './dtos/screen-time.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let ScreenTimeController = class ScreenTimeController {
    screenTimeService;
    constructor(screenTimeService) {
        this.screenTimeService = screenTimeService;
    }
    async listGrants(childId) {
        const grants = await this.screenTimeService.listGrantsByChild(childId);
        return grants.map((g) => this.toGrantDto(g));
    }
    async createGrant(childId, dto) {
        const grant = await this.screenTimeService.createGrant({
            childId,
            grantedBy: dto.grantedBy,
            minutes: dto.minutes,
            expiresAt: new Date(dto.expiresAt),
        });
        return this.toGrantDto(grant);
    }
    async updateGrant(grantId, dto) {
        const grant = await this.screenTimeService.updateGrant(grantId, {
            minutes: dto.minutes,
            expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
            isUsed: dto.isUsed,
        });
        return this.toGrantDto(grant);
    }
    async deleteGrant(grantId) {
        await this.screenTimeService.deleteGrant(grantId);
    }
    async listSessions(childId) {
        const sessions = await this.screenTimeService.listSessionsByChild(childId);
        return sessions.map((s) => this.toSessionDto(s));
    }
    async createSession(dto) {
        const session = await this.screenTimeService.createSession({
            childId: dto.childId,
            deviceId: dto.deviceId,
            appName: dto.appName,
            startAt: new Date(dto.startAt),
            endAt: dto.endAt ? new Date(dto.endAt) : undefined,
            duration: dto.duration,
        });
        return this.toSessionDto(session);
    }
    toGrantDto(grant) {
        return {
            id: grant.id,
            childId: grant.childId,
            grantedBy: grant.grantedBy,
            minutes: grant.minutes,
            expiresAt: grant.expiresAt,
            isUsed: grant.isUsed,
            createdAt: grant.createdAt,
        };
    }
    toSessionDto(session) {
        return {
            id: session.id,
            childId: session.childId,
            deviceId: session.deviceId,
            appName: session.appName,
            startAt: session.startAt,
            endAt: session.endAt,
            duration: session.duration,
            createdAt: session.createdAt,
        };
    }
};
__decorate([
    Get('grants'),
    ApiOperation({ summary: 'List time grants for child' }),
    ApiResponse({ status: 200, type: [TimeGrantDto] }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ScreenTimeController.prototype, "listGrants", null);
__decorate([
    Post('grants'),
    ApiOperation({ summary: 'Create time grant' }),
    ApiResponse({ status: 201, type: TimeGrantDto }),
    __param(0, Param('childId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateTimeGrantDto]),
    __metadata("design:returntype", Promise)
], ScreenTimeController.prototype, "createGrant", null);
__decorate([
    Patch('grants/:grantId'),
    ApiOperation({ summary: 'Update time grant' }),
    ApiResponse({ status: 200, type: TimeGrantDto }),
    __param(0, Param('grantId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateTimeGrantDto]),
    __metadata("design:returntype", Promise)
], ScreenTimeController.prototype, "updateGrant", null);
__decorate([
    Delete('grants/:grantId'),
    ApiOperation({ summary: 'Delete time grant' }),
    ApiResponse({ status: 200, description: 'Deleted' }),
    __param(0, Param('grantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ScreenTimeController.prototype, "deleteGrant", null);
__decorate([
    Get('sessions'),
    ApiOperation({ summary: 'List usage sessions for child' }),
    ApiResponse({ status: 200, type: [UsageSessionDto] }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ScreenTimeController.prototype, "listSessions", null);
__decorate([
    Post('sessions'),
    ApiOperation({ summary: 'Create usage session' }),
    ApiResponse({ status: 201, type: UsageSessionDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUsageSessionDto]),
    __metadata("design:returntype", Promise)
], ScreenTimeController.prototype, "createSession", null);
ScreenTimeController = __decorate([
    ApiTags('screen-time'),
    Controller('api/v1/children/:childId/screen-time'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [ScreenTimeService])
], ScreenTimeController);
export { ScreenTimeController };
//# sourceMappingURL=screen-time.controller.js.map