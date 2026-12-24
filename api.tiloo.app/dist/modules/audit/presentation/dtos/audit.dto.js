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
import { IsString, IsOptional, IsUUID, IsDateString } from 'class-validator';
export class AuditEntryDto {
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
], AuditEntryDto.prototype, "id", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditEntryDto.prototype, "familyId", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditEntryDto.prototype, "guardianId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], AuditEntryDto.prototype, "action", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditEntryDto.prototype, "entity", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AuditEntryDto.prototype, "entityId", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Object)
], AuditEntryDto.prototype, "details", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], AuditEntryDto.prototype, "createdAt", void 0);
export class AuditFilterDto {
    familyId;
    guardianId;
    action;
    startDate;
    endDate;
    limit;
    offset;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], AuditFilterDto.prototype, "familyId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], AuditFilterDto.prototype, "guardianId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AuditFilterDto.prototype, "action", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], AuditFilterDto.prototype, "startDate", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], AuditFilterDto.prototype, "endDate", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Number)
], AuditFilterDto.prototype, "limit", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Number)
], AuditFilterDto.prototype, "offset", void 0);
export class CreateAuditEntryDto {
    familyId;
    guardianId;
    action;
    entity;
    entityId;
    details;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateAuditEntryDto.prototype, "familyId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateAuditEntryDto.prototype, "guardianId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateAuditEntryDto.prototype, "action", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAuditEntryDto.prototype, "entity", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAuditEntryDto.prototype, "entityId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Object)
], CreateAuditEntryDto.prototype, "details", void 0);
//# sourceMappingURL=audit.dto.js.map