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
import { Controller, Get, Post, Body, Param, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ActivitiesService } from '../application/activities.service.js';
import { ActivityDto, CreateActivityDto } from './dtos/activities.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let ActivitiesController = class ActivitiesController {
    activitiesService;
    constructor(activitiesService) {
        this.activitiesService = activitiesService;
    }
    async listByChild(childId) {
        const activities = await this.activitiesService.listByChild(childId);
        return activities.map((a) => this.toDto(a));
    }
    async listByDevice(deviceId) {
        const activities = await this.activitiesService.listByDevice(deviceId);
        return activities.map((a) => this.toDto(a));
    }
    async create(dto) {
        const activity = await this.activitiesService.create({
            childId: dto.childId,
            deviceId: dto.deviceId,
            type: dto.type,
            occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : undefined,
            payload: dto.payload,
        });
        return this.toDto(activity);
    }
    toDto(activity) {
        return {
            id: activity.id,
            childId: activity.childId,
            deviceId: activity.deviceId,
            type: activity.type,
            occurredAt: activity.occurredAt,
            payload: activity.payload,
            createdAt: activity.createdAt,
        };
    }
};
__decorate([
    Get('child/:childId'),
    ApiOperation({ summary: 'List activities for child' }),
    ApiResponse({ status: 200, type: [ActivityDto] }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ActivitiesController.prototype, "listByChild", null);
__decorate([
    Get('device/:deviceId'),
    ApiOperation({ summary: 'List activities for device' }),
    ApiResponse({ status: 200, type: [ActivityDto] }),
    __param(0, Param('deviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ActivitiesController.prototype, "listByDevice", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Create activity' }),
    ApiResponse({ status: 201, type: ActivityDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateActivityDto]),
    __metadata("design:returntype", Promise)
], ActivitiesController.prototype, "create", null);
ActivitiesController = __decorate([
    ApiTags('activities'),
    Controller('api/v1/activities'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [ActivitiesService])
], ActivitiesController);
export { ActivitiesController };
//# sourceMappingURL=activities.controller.js.map