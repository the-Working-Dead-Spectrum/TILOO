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
let ChildService = class ChildService {
    childRepository;
    constructor(childRepository) {
        this.childRepository = childRepository;
    }
    async listByFamily(familyId) {
        return this.childRepository.findByFamily(familyId);
    }
    async getById(id) {
        const child = await this.childRepository.findById(id);
        if (!child) {
            throw new NotFoundException('Child not found');
        }
        return child;
    }
    async create(data) {
        return this.childRepository.create(data);
    }
    async update(id, data) {
        const existing = await this.childRepository.findById(id);
        if (!existing) {
            throw new NotFoundException('Child not found');
        }
        return this.childRepository.update({ where: { id }, data });
    }
    async remove(id) {
        const existing = await this.childRepository.findById(id);
        if (!existing) {
            throw new NotFoundException('Child not found');
        }
        await this.childRepository.delete(id);
    }
};
ChildService = __decorate([
    Injectable(),
    __param(0, Inject('ChildRepository')),
    __metadata("design:paramtypes", [Object])
], ChildService);
export { ChildService };
//# sourceMappingURL=child.service.js.map