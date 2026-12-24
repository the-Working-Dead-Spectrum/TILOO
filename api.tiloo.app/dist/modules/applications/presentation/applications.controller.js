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
import { ApplicationService } from '../application/application.service.js';
import { AppRuleDto, CreateAppRuleDto, UpdateAppRuleDto, InstalledAppDto, UpsertInstalledAppDto, } from './dtos/application.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let ApplicationsController = class ApplicationsController {
    applicationService;
    constructor(applicationService) {
        this.applicationService = applicationService;
    }
    async listByChild(childId) {
        const rules = await this.applicationService.listByChild(childId);
        return rules.map((r) => this.toDto(r));
    }
    async create(childId, dto) {
        const rule = await this.applicationService.createAppRule({
            childId,
            policyId: dto.policyId,
            appName: dto.appName,
            packageName: dto.packageName,
            state: dto.state,
            dailyLimit: dto.dailyLimit,
        });
        return this.toDto(rule);
    }
    async update(ruleId, dto) {
        const rule = await this.applicationService.updateAppRule(ruleId, {
            appName: dto.appName,
            packageName: dto.packageName,
            state: dto.state,
            dailyLimit: dto.dailyLimit,
        });
        return this.toDto(rule);
    }
    async remove(ruleId) {
        await this.applicationService.deleteAppRule(ruleId);
    }
    toDto(rule) {
        return {
            id: rule.id,
            childId: rule.childId,
            appName: rule.appName,
            packageName: rule.packageName,
            state: rule.state,
            dailyLimit: rule.dailyLimit,
            createdAt: rule.createdAt,
            updatedAt: rule.updatedAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List app rules for child' }),
    ApiResponse({ status: 200, type: [AppRuleDto] }),
    __param(0, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApplicationsController.prototype, "listByChild", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Create app rule' }),
    ApiResponse({ status: 201, type: AppRuleDto }),
    __param(0, Param('childId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateAppRuleDto]),
    __metadata("design:returntype", Promise)
], ApplicationsController.prototype, "create", null);
__decorate([
    Patch(':ruleId'),
    ApiOperation({ summary: 'Update app rule' }),
    ApiResponse({ status: 200, type: AppRuleDto }),
    __param(0, Param('ruleId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateAppRuleDto]),
    __metadata("design:returntype", Promise)
], ApplicationsController.prototype, "update", null);
__decorate([
    Delete(':ruleId'),
    ApiOperation({ summary: 'Delete app rule' }),
    ApiResponse({ status: 200, description: 'Deleted' }),
    __param(0, Param('ruleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApplicationsController.prototype, "remove", null);
ApplicationsController = __decorate([
    ApiTags('applications'),
    Controller('api/v1/children/:childId/apps'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [ApplicationService])
], ApplicationsController);
export { ApplicationsController };
let DeviceAppsController = class DeviceAppsController {
    applicationService;
    constructor(applicationService) {
        this.applicationService = applicationService;
    }
    async listInstalled(deviceId) {
        const apps = await this.applicationService.listInstalledApps(deviceId);
        return apps.map((a) => this.toDto(a));
    }
    async upsert(deviceId, dto) {
        const app = await this.applicationService.upsertInstalledApp({
            deviceId,
            appName: dto.appName,
            packageName: dto.packageName,
            isLaunchable: dto.isLaunchable,
        });
        return this.toDto(app);
    }
    toDto(app) {
        return {
            id: app.id,
            deviceId: app.deviceId,
            appName: app.appName,
            packageName: app.packageName,
            isLaunchable: app.isLaunchable,
            firstSeenAt: app.firstSeenAt,
            lastSeenAt: app.lastSeenAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List installed apps on device' }),
    ApiResponse({ status: 200, type: [InstalledAppDto] }),
    __param(0, Param('deviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DeviceAppsController.prototype, "listInstalled", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Upsert installed app' }),
    ApiResponse({ status: 201, type: InstalledAppDto }),
    __param(0, Param('deviceId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpsertInstalledAppDto]),
    __metadata("design:returntype", Promise)
], DeviceAppsController.prototype, "upsert", null);
DeviceAppsController = __decorate([
    ApiTags('devices'),
    Controller('api/v1/devices/:deviceId/apps'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [ApplicationService])
], DeviceAppsController);
export { DeviceAppsController };
//# sourceMappingURL=applications.controller.js.map