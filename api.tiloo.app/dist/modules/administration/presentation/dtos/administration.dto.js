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
import { IsString, IsOptional, IsBoolean } from 'class-validator';
export class FamilyDto {
    id;
    name;
    timezone;
    isSuspended;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], FamilyDto.prototype, "id", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], FamilyDto.prototype, "name", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], FamilyDto.prototype, "timezone", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], FamilyDto.prototype, "isSuspended", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], FamilyDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], FamilyDto.prototype, "updatedAt", void 0);
export class AdminFamilyFilterDto {
    search;
    isSuspended;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AdminFamilyFilterDto.prototype, "search", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AdminFamilyFilterDto.prototype, "isSuspended", void 0);
export class AuditLogDto {
    id;
    familyId;
    guardianId;
    action;
    entity;
    entityId;
    details;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], AuditLogDto.prototype, "id", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditLogDto.prototype, "familyId", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditLogDto.prototype, "guardianId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], AuditLogDto.prototype, "action", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditLogDto.prototype, "entity", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditLogDto.prototype, "entityId", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Object)
], AuditLogDto.prototype, "details", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], AuditLogDto.prototype, "createdAt", void 0);
export class AdminAuditFilterDto {
    familyId;
    guardianId;
    action;
    startDate;
    endDate;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AdminAuditFilterDto.prototype, "familyId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AdminAuditFilterDto.prototype, "guardianId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AdminAuditFilterDto.prototype, "action", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Date)
], AdminAuditFilterDto.prototype, "startDate", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Date)
], AdminAuditFilterDto.prototype, "endDate", void 0);
//# sourceMappingURL=administration.dto.js.map