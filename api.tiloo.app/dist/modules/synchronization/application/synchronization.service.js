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
let SynchronizationService = class SynchronizationService {
    syncEventRepository;
    outboxRepository;
    constructor(syncEventRepository, outboxRepository) {
        this.syncEventRepository = syncEventRepository;
        this.outboxRepository = outboxRepository;
    }
    async listEventsByDevice(deviceId) {
        return this.syncEventRepository.findByDevice(deviceId);
    }
    async createEvent(data) {
        return this.syncEventRepository.create(data);
    }
    async markEventProcessed(id) {
        await this.syncEventRepository.markProcessed(id);
    }
    async getUnprocessedEvents() {
        return this.syncEventRepository.findUnprocessed();
    }
    async getUnpublishedOutbox() {
        return this.outboxRepository.findUnpublished();
    }
    async markOutboxPublished(id) {
        await this.outboxRepository.markPublished(id);
    }
    async createOutboxEntry(data) {
        return this.outboxRepository.create(data);
    }
};
SynchronizationService = __decorate([
    Injectable(),
    __param(0, Inject('SyncEventRepository')),
    __param(1, Inject('OutboxRepository')),
    __metadata("design:paramtypes", [Object, Object])
], SynchronizationService);
export { SynchronizationService };
//# sourceMappingURL=synchronization.service.js.map