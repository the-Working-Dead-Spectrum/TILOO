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
export class ActivityDto {
    id;
    childId;
    deviceId;
    type;
    occurredAt;
    payload;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ActivityDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ActivityDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ActivityDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ActivityDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ActivityDto.prototype, "occurredAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], ActivityDto.prototype, "payload", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ActivityDto.prototype, "createdAt", void 0);
export class CreateActivityDto {
    childId;
    deviceId;
    type;
    occurredAt;
    payload;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], CreateActivityDto.prototype, "childId", void 0);
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], CreateActivityDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateActivityDto.prototype, "type", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsDateString(),
    __metadata("design:type", Date)
], CreateActivityDto.prototype, "occurredAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], CreateActivityDto.prototype, "payload", void 0);
//# sourceMappingURL=activities.dto.js.map