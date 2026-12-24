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
let AdministrationService = class AdministrationService {
    adminRepository;
    constructor(adminRepository) {
        this.adminRepository = adminRepository;
    }
    async findAllFamilies(filters) {
        return this.adminRepository.findAllFamilies(filters);
    }
    async suspendFamily(familyId) {
        const families = await this.adminRepository.findAllFamilies({});
        if (!families.find(f => f.id === familyId)) {
            throw new NotFoundException('Family not found');
        }
        await this.adminRepository.suspendFamily(familyId);
    }
    async findAuditLogs(filters) {
        return this.adminRepository.findAuditLogs(filters);
    }
};
AdministrationService = __decorate([
    Injectable(),
    __param(0, Inject('AdminRepository')),
    __metadata("design:paramtypes", [Object])
], AdministrationService);
export { AdministrationService };
//# sourceMappingURL=administration.service.js.map