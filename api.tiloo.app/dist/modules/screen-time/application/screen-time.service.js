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
let ScreenTimeService = class ScreenTimeService {
    timeGrantRepository;
    usageSessionRepository;
    constructor(timeGrantRepository, usageSessionRepository) {
        this.timeGrantRepository = timeGrantRepository;
        this.usageSessionRepository = usageSessionRepository;
    }
    async listGrantsByChild(childId) {
        return this.timeGrantRepository.findByChild(childId);
    }
    async createGrant(data) {
        return this.timeGrantRepository.create(data);
    }
    async updateGrant(id, data) {
        const existing = await this.timeGrantRepository.findByChild('');
        if (!existing.find(g => g.id === id)) {
            throw new NotFoundException('Time grant not found');
        }
        return this.timeGrantRepository.update({ where: { id }, data });
    }
    async deleteGrant(id) {
        await this.timeGrantRepository.delete(id);
    }
    async listSessionsByChild(childId) {
        return this.usageSessionRepository.findByChild(childId);
    }
    async listSessionsByDevice(deviceId) {
        return this.usageSessionRepository.findByDevice(deviceId);
    }
    async createSession(data) {
        return this.usageSessionRepository.create(data);
    }
    async updateSession(id, data) {
        return this.usageSessionRepository.update({ where: { id }, data });
    }
};
ScreenTimeService = __decorate([
    Injectable(),
    __param(0, Inject('TimeGrantRepository')),
    __param(1, Inject('UsageSessionRepository')),
    __metadata("design:paramtypes", [Object, Object])
], ScreenTimeService);
export { ScreenTimeService };
//# sourceMappingURL=screen-time.service.js.map