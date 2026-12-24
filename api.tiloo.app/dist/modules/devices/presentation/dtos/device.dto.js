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
import { IsString } from 'class-validator';
export class DeviceDto {
    id;
    name;
    deviceToken;
    isActive;
    lastSyncAt;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], DeviceDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], DeviceDto.prototype, "name", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], DeviceDto.prototype, "deviceToken", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], DeviceDto.prototype, "isActive", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Date)
], DeviceDto.prototype, "lastSyncAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], DeviceDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], DeviceDto.prototype, "updatedAt", void 0);
export class CreateDeviceDto {
    name;
    deviceToken;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateDeviceDto.prototype, "name", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateDeviceDto.prototype, "deviceToken", void 0);
//# sourceMappingURL=device.dto.js.map