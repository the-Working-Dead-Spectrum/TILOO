var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Rfc9457Exception } from '../../../presentation/exceptions/rfc9457.exception.js';
let JwtAuthGuard = class JwtAuthGuard extends AuthGuard('jwt-access') {
    handleRequest(err, user, _info) {
        if (err || !user) {
            throw new Rfc9457Exception({
                type: 'https://api.tiloo.app/errors/token-expired',
                title: 'Unauthorized',
                status: 401,
                detail: 'Access token expired or revoked.',
                code: 'TOKEN_EXPIRED',
            });
        }
        return user;
    }
};
JwtAuthGuard = __decorate([
    Injectable()
], JwtAuthGuard);
export { JwtAuthGuard };
//# sourceMappingURL=jwt-auth.guard.js.map