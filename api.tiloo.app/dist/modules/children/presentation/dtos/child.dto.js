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
import { IsString, IsOptional, IsIn } from 'class-validator';
export class ChildDto {
    id;
    pseudonym;
    avatar;
    ageBand;
    language;
    profileCode;
    isActive;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ChildDto.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ChildDto.prototype, "pseudonym", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], ChildDto.prototype, "avatar", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ChildDto.prototype, "ageBand", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], ChildDto.prototype, "language", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], ChildDto.prototype, "profileCode", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], ChildDto.prototype, "isActive", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ChildDto.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Date)
], ChildDto.prototype, "updatedAt", void 0);
export class CreateChildDto {
    pseudonym;
    avatar;
    ageBand;
    language;
}
__decorate([
    ApiProperty(),
    IsString(),
    __metadata("design:type", String)
], CreateChildDto.prototype, "pseudonym", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateChildDto.prototype, "avatar", void 0);
__decorate([
    ApiProperty({ enum: ['3-5', '6-9', '10-13'] }),
    IsIn(['3-5', '6-9', '10-13']),
    __metadata("design:type", String)
], CreateChildDto.prototype, "ageBand", void 0);
__decorate([
    ApiProperty({ default: 'fr' }),
    IsString(),
    IsOptional(),
    __metadata("design:type", String)
], CreateChildDto.prototype, "language", void 0);
export class UpdateChildDto {
    pseudonym;
    avatar;
    ageBand;
    language;
    isActive;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateChildDto.prototype, "pseudonym", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateChildDto.prototype, "avatar", void 0);
__decorate([
    ApiPropertyOptional({ enum: ['3-5', '6-9', '10-13'] }),
    IsOptional(),
    IsIn(['3-5', '6-9', '10-13']),
    __metadata("design:type", String)
], UpdateChildDto.prototype, "ageBand", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateChildDto.prototype, "language", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    __metadata("design:type", Boolean)
], UpdateChildDto.prototype, "isActive", void 0);
//# sourceMappingURL=child.dto.js.map