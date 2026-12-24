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
import { IsString, IsOptional, IsDateString, IsIn, IsUUID } from 'class-validator';
export class CommandDto {
    id;
    deviceId;
    type;
    status;
    result;
    expiresAt;
    policyVersion;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CommandDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CommandDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty({ enum: ['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE'] }),
    __metadata("design:type", String)
], CommandDto.prototype, "type", void 0);
__decorate([
    ApiProperty({ enum: ['PENDING', 'DELIVERED', 'APPLIED', 'FAILED', 'EXPIRED', 'CANCELLED'] }),
    __metadata("design:type", String)
], CommandDto.prototype, "status", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], CommandDto.prototype, "result", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], CommandDto.prototype, "expiresAt", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], CommandDto.prototype, "policyVersion", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], CommandDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], CommandDto.prototype, "updatedAt", void 0);
export class CreateCommandDto {
    deviceId;
    type;
    expiresAt;
    policyVersion;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateCommandDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty({ enum: ['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE'] }),
    IsString(),
    IsIn(['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE']),
    __metadata("design:type", String)
], CreateCommandDto.prototype, "type", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], CreateCommandDto.prototype, "expiresAt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateCommandDto.prototype, "policyVersion", void 0);
export class UpdateCommandDto {
    type;
    status;
    result;
    expiresAt;
    policyVersion;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    IsIn(['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE']),
    __metadata("design:type", String)
], UpdateCommandDto.prototype, "type", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    IsIn(['PENDING', 'DELIVERED', 'APPLIED', 'FAILED', 'EXPIRED', 'CANCELLED']),
    __metadata("design:type", String)
], UpdateCommandDto.prototype, "status", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateCommandDto.prototype, "result", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], UpdateCommandDto.prototype, "expiresAt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateCommandDto.prototype, "policyVersion", void 0);
export class CommandAckDto {
    id;
    commandId;
    deviceId;
    acknowledgedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CommandAckDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CommandAckDto.prototype, "commandId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CommandAckDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], CommandAckDto.prototype, "acknowledgedAt", void 0);
export class CreateCommandAckDto {
    commandId;
    deviceId;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], CreateCommandAckDto.prototype, "commandId", void 0);
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], CreateCommandAckDto.prototype, "deviceId", void 0);
//# sourceMappingURL=commands.dto.js.map