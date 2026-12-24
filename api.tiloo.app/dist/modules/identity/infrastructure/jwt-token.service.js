var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
let JwtTokenService = class JwtTokenService {
    jwtService;
    configService;
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async generateAccessToken(payload) {
        return this.jwtService.signAsync({ ...payload, type: 'access' }, {
            secret: this.configService.get('app.jwt.secret'),
            expiresIn: this.configService
                .get('app.jwt.accessTokenTtl'),
        });
    }
    async generateRefreshToken(payload) {
        return this.jwtService.signAsync({ ...payload, type: 'refresh' }, {
            secret: this.configService.get('app.jwt.secret'),
            expiresIn: this.configService
                .get('app.jwt.refreshTokenTtl'),
        });
    }
    async verifyToken(token) {
        try {
            const payload = await this.jwtService.verifyAsync(token, {
                secret: this.configService.get('app.jwt.secret'),
            });
            return {
                sub: payload.sub,
                email: payload.email,
                role: payload.role,
                type: payload.type,
            };
        }
        catch {
            return null;
        }
    }
};
JwtTokenService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService,
        ConfigService])
], JwtTokenService);
export { JwtTokenService };
//# sourceMappingURL=jwt-token.service.js.map