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
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EducationService } from '../application/education.service.js';
import { ContentDto, ContentFilterDto, CreateContentDto, UpdateContentDto, ContentProgressDto, CreateContentProgressDto, UpdateContentProgressDto, } from './dtos/education.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';
let EducationController = class EducationController {
    educationService;
    constructor(educationService) {
        this.educationService = educationService;
    }
    async listContent(filter) {
        const contents = await this.educationService.listContent({
            ageBand: filter.ageBand,
            category: filter.category,
            lang: filter.lang,
        });
        return contents.map((c) => this.toDto(c));
    }
    async getContent(contentId) {
        const content = await this.educationService.getContent(contentId);
        return this.toDto(content);
    }
    async createContent(dto) {
        const content = await this.educationService.createContent({
            title: dto.title,
            description: dto.description,
            category: dto.category,
            ageBand: dto.ageBand,
            language: dto.language,
            url: dto.url,
            rightsProof: dto.rightsProof,
        });
        return this.toDto(content);
    }
    async updateContent(contentId, dto) {
        const content = await this.educationService.updateContent(contentId, {
            title: dto.title,
            description: dto.description,
            category: dto.category,
            ageBand: dto.ageBand,
            language: dto.language,
            url: dto.url,
            rightsProof: dto.rightsProof,
            isActive: dto.isActive,
        });
        return this.toDto(content);
    }
    async deleteContent(contentId) {
        await this.educationService.deleteContent(contentId);
    }
    async getProgress(contentId, childId) {
        const progress = await this.educationService.getContentProgress(childId, contentId);
        return this.toProgressDto(progress);
    }
    async createProgress(dto) {
        const progress = await this.educationService.createContentProgress({
            childId: dto.childId,
            contentId: dto.contentId,
            progress: dto.progress,
        });
        return this.toProgressDto(progress);
    }
    async updateProgress(progressId, dto) {
        const progress = await this.educationService.updateContentProgress(progressId, {
            progress: dto.progress,
            completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined,
        });
        return this.toProgressDto(progress);
    }
    toDto(content) {
        return {
            id: content.id,
            title: content.title,
            description: content.description,
            category: content.category,
            ageBand: content.ageBand,
            language: content.language,
            url: content.url,
            rightsProof: content.rightsProof,
            isActive: content.isActive,
            createdAt: content.createdAt,
            updatedAt: content.updatedAt,
        };
    }
    toProgressDto(progress) {
        return {
            id: progress.id,
            childId: progress.childId,
            contentId: progress.contentId,
            progress: progress.progress,
            completedAt: progress.completedAt,
            createdAt: progress.createdAt,
        };
    }
};
__decorate([
    Get('contents'),
    ApiOperation({ summary: 'List educational content' }),
    ApiResponse({ status: 200, type: [ContentDto] }),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ContentFilterDto]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "listContent", null);
__decorate([
    Get('contents/:contentId'),
    ApiOperation({ summary: 'Get content by ID' }),
    ApiResponse({ status: 200, type: ContentDto }),
    __param(0, Param('contentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "getContent", null);
__decorate([
    Post('contents'),
    ApiOperation({ summary: 'Create content' }),
    ApiResponse({ status: 201, type: ContentDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateContentDto]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "createContent", null);
__decorate([
    Patch('contents/:contentId'),
    ApiOperation({ summary: 'Update content' }),
    ApiResponse({ status: 200, type: ContentDto }),
    __param(0, Param('contentId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateContentDto]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "updateContent", null);
__decorate([
    Delete('contents/:contentId'),
    ApiOperation({ summary: 'Delete content' }),
    ApiResponse({ status: 200, description: 'Deleted' }),
    __param(0, Param('contentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "deleteContent", null);
__decorate([
    Get('contents/:contentId/progress/:childId'),
    ApiOperation({ summary: 'Get content progress for child' }),
    ApiResponse({ status: 200, type: ContentProgressDto }),
    __param(0, Param('contentId')),
    __param(1, Param('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "getProgress", null);
__decorate([
    Post('progress'),
    ApiOperation({ summary: 'Create content progress' }),
    ApiResponse({ status: 201, type: ContentProgressDto }),
    __param(0, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateContentProgressDto]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "createProgress", null);
__decorate([
    Patch('progress/:progressId'),
    ApiOperation({ summary: 'Update content progress' }),
    ApiResponse({ status: 200, type: ContentProgressDto }),
    __param(0, Param('progressId')),
    __param(1, Body(new ValidationPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateContentProgressDto]),
    __metadata("design:returntype", Promise)
], EducationController.prototype, "updateProgress", null);
EducationController = __decorate([
    ApiTags('education'),
    Controller('api/v1/education'),
    UseGuards(JwtAuthGuard),
    ApiBearerAuth(),
    __metadata("design:paramtypes", [EducationService])
], EducationController);
export { EducationController };
//# sourceMappingURL=education.controller.js.map