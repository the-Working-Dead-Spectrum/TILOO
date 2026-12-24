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
import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DeviceService } from '../application/device.service.js';
import { DeviceDto, CreateDeviceDto } from './dtos/device.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let DevicesController = class DevicesController {
    deviceService;
    constructor(deviceService) {
        this.deviceService = deviceService;
    }
    async list(req) {
        const devices = await this.deviceService.listByFamily(req.user.familyId);
        return devices.map((d) => this.toDto(d));
    }
    async getById(deviceId) {
        const device = await this.deviceService.getById(deviceId);
        return this.toDto(device);
    }
    async create(req, dto) {
        const device = await this.deviceService.create({
            familyId: req.user.familyId,
            name: dto.name,
            deviceToken: dto.deviceToken,
        });
        return this.toDto(device);
    }
    async remove(deviceId) {
        await this.deviceService.remove(deviceId);
    }
    toDto(device) {
        return {
            id: device.id,
            name: device.name,
            deviceToken: device.deviceToken,
            isActive: device.isActive,
            lastSyncAt: device.lastSyncAt,
            createdAt: device.createdAt,
            updatedAt: device.updatedAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List family devices' }),
    ApiResponse({ status: 200, type: [DeviceDto] }),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DevicesController.prototype, "list", null);
__decorate([
    Get(':deviceId'),
    ApiOperation({ summary: 'Get device by ID' }),
    ApiResponse({ status: 200, type: DeviceDto }),
    __param(0, Param('deviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DevicesController.prototype, "getById", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Register device' }),
    ApiResponse({ status: 201, type: DeviceDto }),
    __param(0, Request()),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateDeviceDto]),
    __metadata("design:returntype", Promise)
], DevicesController.prototype, "create", null);
__decorate([
    Delete(':deviceId'),
    ApiOperation({ summary: 'Unregister device' }),
    ApiResponse({ status: 200, description: 'Device unregistered' }),
    __param(0, Param('deviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DevicesController.prototype, "remove", null);
DevicesController = __decorate([
    ApiTags('devices'),
    Controller('api/v1/devices'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [DeviceService])
], DevicesController);
export { DevicesController };
//# sourceMappingURL=devices.controller.js.map