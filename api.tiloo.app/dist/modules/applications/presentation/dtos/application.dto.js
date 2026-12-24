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
import { IsString, IsOptional, IsIn, IsInt, Min } from 'class-validator';
export class AppRuleDto {
    id;
    childId;
    appName;
    packageName;
    state;
    dailyLimit;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], AppRuleDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], AppRuleDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], AppRuleDto.prototype, "appName", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], AppRuleDto.prototype, "packageName", void 0);
__decorate([
    ApiProperty({ enum: ['ALLOWED', 'BLOCKED', 'LIMITED'] }),
    __metadata("design:type", String)
], AppRuleDto.prototype, "state", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], AppRuleDto.prototype, "dailyLimit", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], AppRuleDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], AppRuleDto.prototype, "updatedAt", void 0);
export class CreateAppRuleDto {
    childId;
    policyId;
    appName;
    packageName;
    state;
    dailyLimit;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateAppRuleDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateAppRuleDto.prototype, "policyId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateAppRuleDto.prototype, "appName", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateAppRuleDto.prototype, "packageName", void 0);
__decorate([
    ApiProperty({ enum: ['ALLOWED', 'BLOCKED', 'LIMITED'], default: 'BLOCKED' }),
    IsOptional(),
    IsIn(['ALLOWED', 'BLOCKED', 'LIMITED']),
    __metadata("design:type", String)
], CreateAppRuleDto.prototype, "state", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateAppRuleDto.prototype, "dailyLimit", void 0);
export class UpdateAppRuleDto {
    appName;
    packageName;
    state;
    dailyLimit;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateAppRuleDto.prototype, "appName", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateAppRuleDto.prototype, "packageName", void 0);
__decorate([
    ApiPropertyOptional({ enum: ['ALLOWED', 'BLOCKED', 'LIMITED'] }),
    IsOptional(),
    IsIn(['ALLOWED', 'BLOCKED', 'LIMITED']),
    __metadata("design:type", String)
], UpdateAppRuleDto.prototype, "state", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], UpdateAppRuleDto.prototype, "dailyLimit", void 0);
export class InstalledAppDto {
    id;
    deviceId;
    appName;
    packageName;
    isLaunchable;
    firstSeenAt;
    lastSeenAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], InstalledAppDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], InstalledAppDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], InstalledAppDto.prototype, "appName", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], InstalledAppDto.prototype, "packageName", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], InstalledAppDto.prototype, "isLaunchable", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], InstalledAppDto.prototype, "firstSeenAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], InstalledAppDto.prototype, "lastSeenAt", void 0);
export class UpsertInstalledAppDto {
    deviceId;
    appName;
    packageName;
    isLaunchable;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], UpsertInstalledAppDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], UpsertInstalledAppDto.prototype, "appName", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], UpsertInstalledAppDto.prototype, "packageName", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Boolean)
], UpsertInstalledAppDto.prototype, "isLaunchable", void 0);
//# sourceMappingURL=application.dto.js.map