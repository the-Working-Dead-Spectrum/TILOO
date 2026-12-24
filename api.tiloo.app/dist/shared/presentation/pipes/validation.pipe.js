var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, BadRequestException, } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
let ValidationPipe = class ValidationPipe {
    async transform(value, metadata) {
        if (!metadata.metatype || this.isPrimitive(metadata.metatype)) {
            return value;
        }
        const object = plainToInstance(metadata.metatype, value);
        const errors = await validate(object, {
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        });
        if (errors.length > 0) {
            const details = errors.map((error) => ({
                field: error.property,
                constraints: error.constraints,
            }));
            throw new BadRequestException({
                message: 'Validation failed',
                code: 'VALIDATION_FAILED',
                details,
            });
        }
        return object;
    }
    isPrimitive(metatype) {
        const types = [String, Boolean, Number, Array, Object];
        return types.includes(metatype);
    }
};
ValidationPipe = __decorate([
    Injectable()
], ValidationPipe);
export { ValidationPipe };
//# sourceMappingURL=validation.pipe.js.map