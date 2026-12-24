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
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
let DeviceService = class DeviceService {
    deviceRepository;
    constructor(deviceRepository) {
        this.deviceRepository = deviceRepository;
    }
    async listByFamily(familyId) {
        return this.deviceRepository.findByFamily(familyId);
    }
    async getById(id) {
        const device = await this.deviceRepository.findById(id);
        if (!device) {
            throw new NotFoundException('Device not found');
        }
        return device;
    }
    async create(data) {
        return this.deviceRepository.create(data);
    }
    async remove(id) {
        const existing = await this.deviceRepository.findById(id);
        if (!existing) {
            throw new NotFoundException('Device not found');
        }
        await this.deviceRepository.delete(id);
    }
};
DeviceService = __decorate([
    Injectable(),
    __param(0, Inject('DeviceRepository')),
    __metadata("design:paramtypes", [Object])
], DeviceService);
export { DeviceService };
//# sourceMappingURL=device.service.js.map