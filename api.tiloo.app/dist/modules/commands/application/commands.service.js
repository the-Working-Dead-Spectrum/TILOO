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
import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
let CommandsService = class CommandsService {
    commandRepository;
    commandAckRepository;
    constructor(commandRepository, commandAckRepository) {
        this.commandRepository = commandRepository;
        this.commandAckRepository = commandAckRepository;
    }
    async listByDevice(deviceId) {
        return this.commandRepository.findByDevice(deviceId);
    }
    async getById(id) {
        const command = await this.commandRepository.findById(id);
        if (!command) {
            throw new NotFoundException('Command not found');
        }
        return command;
    }
    async create(data) {
        return this.commandRepository.create(data);
    }
    async update(id, data) {
        const existing = await this.commandRepository.findById(id);
        if (!existing) {
            throw new NotFoundException('Command not found');
        }
        return this.commandRepository.update({ where: { id }, data });
    }
    async acknowledge(commandId, deviceId) {
        const existing = await this.commandAckRepository.findByCommandAndDevice(commandId, deviceId);
        if (existing) {
            throw new ConflictException('Command already acknowledged');
        }
        return this.commandAckRepository.create({ commandId, deviceId });
    }
};
CommandsService = __decorate([
    Injectable(),
    __param(0, Inject('CommandRepository')),
    __param(1, Inject('CommandAckRepository')),
    __metadata("design:paramtypes", [Object, Object])
], CommandsService);
export { CommandsService };
//# sourceMappingURL=commands.service.js.map