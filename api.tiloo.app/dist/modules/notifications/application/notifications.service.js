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
import { Injectable, Inject } from '@nestjs/common';
let NotificationsService = class NotificationsService {
    notificationRepository;
    pushTokenRepository;
    constructor(notificationRepository, pushTokenRepository) {
        this.notificationRepository = notificationRepository;
        this.pushTokenRepository = pushTokenRepository;
    }
    async listByGuardian(guardianId) {
        return this.notificationRepository.findByGuardian(guardianId);
    }
    async listByDevice(deviceId) {
        return this.notificationRepository.findByDevice(deviceId);
    }
    async create(data) {
        return this.notificationRepository.create(data);
    }
    async markRead(id) {
        await this.notificationRepository.markRead(id);
    }
    async registerPushToken(data) {
        return this.pushTokenRepository.create(data);
    }
    async unregisterPushToken(deviceId) {
        await this.pushTokenRepository.delete(deviceId);
    }
};
NotificationsService = __decorate([
    Injectable(),
    __param(0, Inject('NotificationRepository')),
    __param(1, Inject('PushTokenRepository')),
    __metadata("design:paramtypes", [Object, Object])
], NotificationsService);
export { NotificationsService };
//# sourceMappingURL=notifications.service.js.map