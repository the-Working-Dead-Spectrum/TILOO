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
import { IsString, IsOptional, IsDateString, IsUUID } from 'class-validator';
export class SyncEventDto {
    id;
    deviceId;
    type;
    occurredAt;
    schemaVersion;
    payload;
    processedAt;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], SyncEventDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], SyncEventDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], SyncEventDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], SyncEventDto.prototype, "occurredAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], SyncEventDto.prototype, "schemaVersion", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], SyncEventDto.prototype, "payload", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Date)
], SyncEventDto.prototype, "processedAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], SyncEventDto.prototype, "createdAt", void 0);
export class CreateSyncEventDto {
    deviceId;
    type;
    occurredAt;
    schemaVersion;
    payload;
}
__decorate([
    ApiProperty(),
    IsUUID(),
    __metadata("design:type", String)
], CreateSyncEventDto.prototype, "deviceId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateSyncEventDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    IsDateString(),
    __metadata("design:type", Date)
], CreateSyncEventDto.prototype, "occurredAt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateSyncEventDto.prototype, "schemaVersion", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], CreateSyncEventDto.prototype, "payload", void 0);
export class OutboxDto {
    id;
    aggregateType;
    aggregateId;
    type;
    payload;
    published;
    publishedAt;
    createdAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OutboxDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OutboxDto.prototype, "aggregateType", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OutboxDto.prototype, "aggregateId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], OutboxDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], OutboxDto.prototype, "payload", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], OutboxDto.prototype, "published", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Date)
], OutboxDto.prototype, "publishedAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], OutboxDto.prototype, "createdAt", void 0);
export class CreateOutboxDto {
    aggregateType;
    aggregateId;
    type;
    payload;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateOutboxDto.prototype, "aggregateType", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateOutboxDto.prototype, "aggregateId", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateOutboxDto.prototype, "type", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], CreateOutboxDto.prototype, "payload", void 0);
//# sourceMappingURL=synchronization.dto.js.map