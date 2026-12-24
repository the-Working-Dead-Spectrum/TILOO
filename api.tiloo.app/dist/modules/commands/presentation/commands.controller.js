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
import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CommandsService } from '../application/commands.service.js';
import { CommandDto, CreateCommandDto, UpdateCommandDto, CommandAckDto, CreateCommandAckDto, } from './dtos/commands.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let CommandsController = class CommandsController {
    commandsService;
    constructor(commandsService) {
        this.commandsService = commandsService;
    }
    async list(req) {
        const commands = await this.commandsService.listByDevice(req.user.familyId);
        return commands.map((c) => this.toDto(c));
    }
    async getById(commandId) {
        const command = await this.commandsService.getById(commandId);
        return this.toDto(command);
    }
    async create(dto) {
        const command = await this.commandsService.create({
            deviceId: dto.deviceId,
            type: dto.type,
            expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
            policyVersion: dto.policyVersion,
        });
        return this.toDto(command);
    }
    async update(commandId, dto) {
        const command = await this.commandsService.update(commandId, {
            type: dto.type,
            status: dto.status,
            result: dto.result,
            expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
            policyVersion: dto.policyVersion,
        });
        return this.toDto(command);
    }
    async acknowledge(commandId, dto) {
        const ack = await this.commandsService.acknowledge(commandId, dto.deviceId);
        return this.toAckDto(ack);
    }
    toDto(command) {
        return {
            id: command.id,
            deviceId: command.deviceId,
            type: command.type,
            status: command.status,
            result: command.result,
            expiresAt: command.expiresAt,
            policyVersion: command.policyVersion,
            createdAt: command.createdAt,
            updatedAt: command.updatedAt,
        };
    }
    toAckDto(ack) {
        return {
            id: ack.id,
            commandId: ack.commandId,
            deviceId: ack.deviceId,
            acknowledgedAt: ack.acknowledgedAt,
        };
    }
};
__decorate([
    Get(),
    ApiOperation({ summary: 'List commands' }),
    ApiResponse({ status: 200, type: [CommandDto] }),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CommandsController.prototype, "list", null);
__decorate([
    Get(':commandId'),
    ApiOperation({ summary: 'Get command by ID' }),
    ApiResponse({ status: 200, type: CommandDto }),
    __param(0, Param('commandId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CommandsController.prototype, "getById", null);
__decorate([
    Post(),
    ApiOperation({ summary: 'Create command' }),
    ApiResponse({ status: 201, type: CommandDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateCommandDto]),
    __metadata("design:returntype", Promise)
], CommandsController.prototype, "create", null);
__decorate([
    Patch(':commandId'),
    ApiOperation({ summary: 'Update command' }),
    ApiResponse({ status: 200, type: CommandDto }),
    __param(0, Param('commandId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateCommandDto]),
    __metadata("design:returntype", Promise)
], CommandsController.prototype, "update", null);
__decorate([
    Post(':commandId/ack'),
    ApiOperation({ summary: 'Acknowledge command' }),
    ApiResponse({ status: 201, type: CommandAckDto }),
    __param(0, Param('commandId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateCommandAckDto]),
    __metadata("design:returntype", Promise)
], CommandsController.prototype, "acknowledge", null);
CommandsController = __decorate([
    ApiTags('commands'),
    Controller('api/v1/commands'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [CommandsService])
], CommandsController);
export { CommandsController };
//# sourceMappingURL=commands.controller.js.map