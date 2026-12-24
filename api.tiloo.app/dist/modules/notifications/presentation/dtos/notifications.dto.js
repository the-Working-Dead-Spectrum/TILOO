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
import { IsString, IsOptional, IsUUID } from 'class-validator';
export class NotificationDto {
    id;
    guardianId;
    deviceId;
    type;
    title;
    body;
    isRead;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationDto.prototype, "id", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], NotificationDto.prototype, "guardianId", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], NotificationDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationDto.prototype, "title", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], NotificationDto.prototype, "body", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], NotificationDto.prototype, "isRead", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], NotificationDto.prototype, "createdAt", void 0);
export class CreateNotificationDto {
    guardianId;
    deviceId;
    type;
    title;
    body;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "guardianId", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "title", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "body", void 0);
export class PushTokenDto {
    id;
    deviceId;
    token;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PushTokenDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PushTokenDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], PushTokenDto.prototype, "token", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], PushTokenDto.prototype, "createdAt", void 0);
export class CreatePushTokenDto {
    deviceId;
    token;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], CreatePushTokenDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreatePushTokenDto.prototype, "token", void 0);
//# sourceMappingURL=notifications.dto.js.map