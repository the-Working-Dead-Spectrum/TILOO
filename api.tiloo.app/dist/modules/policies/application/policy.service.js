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
let PolicyService = class PolicyService {
    policyRepository;
    constructor(policyRepository) {
        this.policyRepository = policyRepository;
    }
    async getCurrentByChild(childId) {
        const policy = await this.policyRepository.findCurrentByChild(childId);
        if (!policy) {
            throw new NotFoundException('No policy found for this child');
        }
        return policy;
    }
    async updatePolicy(id, expectedVersion, data) {
        try {
            return await this.policyRepository.updateWithOptimisticLock(id, expectedVersion, data);
        }
        catch {
            throw new ConflictException('Policy version conflict - policy was modified by another user');
        }
    }
};
PolicyService = __decorate([
    Injectable(),
    __param(0, Inject('PolicyRepository')),
    __metadata("design:paramtypes", [Object])
], PolicyService);
export { PolicyService };
//# sourceMappingURL=policy.service.js.map