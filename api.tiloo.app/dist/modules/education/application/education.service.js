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
let EducationService = class EducationService {
    contentRepository;
    contentProgressRepository;
    constructor(contentRepository, contentProgressRepository) {
        this.contentRepository = contentRepository;
        this.contentProgressRepository = contentProgressRepository;
    }
    async listContent(filters) {
        return this.contentRepository.findAll(filters);
    }
    async getContent(id) {
        const content = await this.contentRepository.findById(id);
        if (!content) {
            throw new Error('Content not found');
        }
        return content;
    }
    async createContent(data) {
        return this.contentRepository.create(data);
    }
    async updateContent(id, data) {
        return this.contentRepository.update(id, data);
    }
    async deleteContent(id) {
        await this.contentRepository.delete(id);
    }
    async getContentProgress(childId, contentId) {
        const progress = await this.contentProgressRepository.findByChildAndContent(childId, contentId);
        if (!progress) {
            throw new Error('Content progress not found');
        }
        return progress;
    }
    async createContentProgress(data) {
        return this.contentProgressRepository.create(data);
    }
    async updateContentProgress(id, data) {
        return this.contentProgressRepository.update(id, data);
    }
};
EducationService = __decorate([
    Injectable(),
    __param(0, Inject('ContentRepository')),
    __param(1, Inject('ContentProgressRepository')),
    __metadata("design:paramtypes", [Object, Object])
], EducationService);
export { EducationService };
//# sourceMappingURL=education.service.js.map