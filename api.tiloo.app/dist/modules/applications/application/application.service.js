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
let ApplicationService = class ApplicationService {
    appRuleRepository;
    installedAppRepository;
    constructor(appRuleRepository, installedAppRepository) {
        this.appRuleRepository = appRuleRepository;
        this.installedAppRepository = installedAppRepository;
    }
    async listByChild(childId) {
        return this.appRuleRepository.findByChild(childId);
    }
    async createAppRule(data) {
        return this.appRuleRepository.create(data);
    }
    async updateAppRule(id, data) {
        const existing = await this.appRuleRepository.findByChild('');
        if (!existing.find(r => r.id === id)) {
            throw new NotFoundException('App rule not found');
        }
        return this.appRuleRepository.update({ where: { id }, data });
    }
    async deleteAppRule(id) {
        await this.appRuleRepository.delete(id);
    }
    async listInstalledApps(deviceId) {
        return this.installedAppRepository.findByDevice(deviceId);
    }
    async upsertInstalledApp(data) {
        return this.installedAppRepository.upsert(data);
    }
};
ApplicationService = __decorate([
    Injectable(),
    __param(0, Inject('AppRuleRepository')),
    __param(1, Inject('InstalledAppRepository')),
    __metadata("design:paramtypes", [Object, Object])
], ApplicationService);
export { ApplicationService };
//# sourceMappingURL=application.service.js.map