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
import { IsString, IsOptional, IsInt, Min, IsDateString } from 'class-validator';
export class TimeGrantDto {
    id;
    childId;
    grantedBy;
    minutes;
    expiresAt;
    isUsed;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TimeGrantDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TimeGrantDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TimeGrantDto.prototype, "grantedBy", void 0);
__decorate([
    ApiProperty(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], TimeGrantDto.prototype, "minutes", void 0);
__decorate([
    ApiProperty(),
    IsDateString(),
    __metadata("design:type", Date)
], TimeGrantDto.prototype, "expiresAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], TimeGrantDto.prototype, "isUsed", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], TimeGrantDto.prototype, "createdAt", void 0);
export class CreateTimeGrantDto {
    childId;
    grantedBy;
    minutes;
    expiresAt;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateTimeGrantDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateTimeGrantDto.prototype, "grantedBy", void 0);
__decorate([
    ApiProperty(),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateTimeGrantDto.prototype, "minutes", void 0);
__decorate([
    ApiProperty(),
    IsDateString(),
    __metadata("design:type", Date)
], CreateTimeGrantDto.prototype, "expiresAt", void 0);
export class UpdateTimeGrantDto {
    minutes;
    expiresAt;
    isUsed;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], UpdateTimeGrantDto.prototype, "minutes", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], UpdateTimeGrantDto.prototype, "expiresAt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Boolean)
], UpdateTimeGrantDto.prototype, "isUsed", void 0);
export class UsageSessionDto {
    id;
    childId;
    deviceId;
    appName;
    startAt;
    endAt;
    duration;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], UsageSessionDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], UsageSessionDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], UsageSessionDto.prototype, "deviceId", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], UsageSessionDto.prototype, "appName", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], UsageSessionDto.prototype, "startAt", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Date)
], UsageSessionDto.prototype, "endAt", void 0);
__decorate([
    ApiProperty(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], UsageSessionDto.prototype, "duration", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], UsageSessionDto.prototype, "createdAt", void 0);
export class CreateUsageSessionDto {
    childId;
    deviceId;
    appName;
    startAt;
    endAt;
    duration;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateUsageSessionDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateUsageSessionDto.prototype, "deviceId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateUsageSessionDto.prototype, "appName", void 0);
__decorate([
    ApiProperty(),
    IsDateString(),
    __metadata("design:type", Date)
], CreateUsageSessionDto.prototype, "startAt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], CreateUsageSessionDto.prototype, "endAt", void 0);
__decorate([
    ApiProperty(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateUsageSessionDto.prototype, "duration", void 0);
export class UpdateUsageSessionDto {
    endAt;
    duration;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], UpdateUsageSessionDto.prototype, "endAt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], UpdateUsageSessionDto.prototype, "duration", void 0);
//# sourceMappingURL=screen-time.dto.js.map