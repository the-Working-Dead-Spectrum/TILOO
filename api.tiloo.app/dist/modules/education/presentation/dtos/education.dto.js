var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';
export class ContentDto {
    id;
    title;
    description;
    category;
    ageBand;
    language;
    url;
    rightsProof;
    isActive;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentDto.prototype, "title", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], ContentDto.prototype, "description", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentDto.prototype, "category", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentDto.prototype, "ageBand", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentDto.prototype, "language", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentDto.prototype, "url", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], ContentDto.prototype, "rightsProof", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ContentDto.prototype, "isActive", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ContentDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ContentDto.prototype, "updatedAt", void 0);
export class ContentFilterDto {
    ageBand;
    category;
    lang;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ContentFilterDto.prototype, "ageBand", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ContentFilterDto.prototype, "category", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ContentFilterDto.prototype, "lang", void 0);
export class CreateContentDto {
    title;
    description;
    category;
    ageBand;
    language;
    url;
    rightsProof;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "title", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "description", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "category", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "ageBand", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "language", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "url", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateContentDto.prototype, "rightsProof", void 0);
export class UpdateContentDto {
    title;
    description;
    category;
    ageBand;
    language;
    url;
    rightsProof;
    isActive;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "title", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "description", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "category", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "ageBand", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "language", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "url", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateContentDto.prototype, "rightsProof", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateContentDto.prototype, "isActive", void 0);
export class ContentProgressDto {
    id;
    childId;
    contentId;
    progress;
    completedAt;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentProgressDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentProgressDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ContentProgressDto.prototype, "contentId", void 0);
__decorate([
    ApiProperty(),
    IsInt(),
    __metadata("design:type", Number)
], ContentProgressDto.prototype, "progress", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Date)
], ContentProgressDto.prototype, "completedAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ContentProgressDto.prototype, "createdAt", void 0);
export class CreateContentProgressDto {
    childId;
    contentId;
    progress;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentProgressDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateContentProgressDto.prototype, "contentId", void 0);
__decorate([
    ApiProperty(),
    IsInt(),
    __metadata("design:type", Number)
], CreateContentProgressDto.prototype, "progress", void 0);
export class UpdateContentProgressDto {
    progress;
    completedAt;
}
__decorate([
    ApiProperty(),
    IsInt(),
    __metadata("design:type", Number)
], UpdateContentProgressDto.prototype, "progress", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Date)
], UpdateContentProgressDto.prototype, "completedAt", void 0);
//# sourceMappingURL=education.dto.js.map