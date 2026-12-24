var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable, Inject } from '@nestjs/common';
import { InvalidCredentialsException, GuardianAlreadyExistsException, InactiveAccountException, } from '../domain/exceptions.js';
let AuthService = class AuthService {
    guardianRepository;
    sessionRepository;
    passwordHashService;
    tokenService;
    constructor(guardianRepository, sessionRepository, passwordHashService, tokenService) {
        this.guardianRepository = guardianRepository;
        this.sessionRepository = sessionRepository;
        this.passwordHashService = passwordHashService;
        this.tokenService = tokenService;
    }
    async register(input) {
        const existing = await this.guardianRepository.findByEmail(input.email);
        if (existing) {
            throw new GuardianAlreadyExistsException(input.email);
        }
        const passwordHash = await this.passwordHashService.hash(input.password);
        const guardian = await this.guardianRepository.create({
            email: input.email,
            passwordHash,
            familyId: '',
        });
        const accessToken = await this.tokenService.generateAccessToken({
            sub: guardian.id,
            email: guardian.email,
            role: guardian.role,
        });
        const refreshToken = await this.tokenService.generateRefreshToken({
            sub: guardian.id,
            email: guardian.email,
            role: guardian.role,
        });
        await this.sessionRepository.create({
            guardianId: guardian.id,
            refreshToken,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        return {
            accessToken,
            refreshToken,
            guardian: {
                id: guardian.id,
                email: guardian.email,
                role: guardian.role,
                isActive: guardian.isActive,
            },
        };
    }
    async login(input) {
        const guardian = await this.guardianRepository.findByEmail(input.email);
        if (!guardian) {
            throw new InvalidCredentialsException();
        }
        if (!guardian.isActive) {
            throw new InactiveAccountException();
        }
        const isValid = await this.passwordHashService.verify(input.password, guardian.passwordHash);
        if (!isValid) {
            await this.guardianRepository.incrementFailedAttempts(guardian.id);
            throw new InvalidCredentialsException();
        }
        await this.guardianRepository.resetFailedAttempts(guardian.id);
        await this.guardianRepository.update({ where: { id: guardian.id }, data: { lastLoginAt: new Date() } });
        const accessToken = await this.tokenService.generateAccessToken({
            sub: guardian.id,
            email: guardian.email,
            role: guardian.role,
        });
        const refreshToken = await this.tokenService.generateRefreshToken({
            sub: guardian.id,
            email: guardian.email,
            role: guardian.role,
        });
        await this.sessionRepository.revokeAllForGuardian(guardian.id);
        await this.sessionRepository.create({
            guardianId: guardian.id,
            refreshToken,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        return {
            accessToken,
            refreshToken,
            guardian: {
                id: guardian.id,
                email: guardian.email,
                role: guardian.role,
                isActive: guardian.isActive,
            },
        };
    }
    async refresh(refreshToken) {
        const session = await this.sessionRepository.findByRefreshToken(refreshToken);
        if (!session || session.revokedAt) {
            throw new InvalidCredentialsException();
        }
        const guardian = await this.guardianRepository.findById(session.guardianId);
        if (!guardian || !guardian.isActive) {
            throw new InvalidCredentialsException();
        }
        await this.sessionRepository.revoke(refreshToken);
        const accessToken = await this.tokenService.generateAccessToken({
            sub: guardian.id,
            email: guardian.email,
            role: guardian.role,
        });
        const newRefreshToken = await this.tokenService.generateRefreshToken({
            sub: guardian.id,
            email: guardian.email,
            role: guardian.role,
        });
        await this.sessionRepository.create({
            guardianId: guardian.id,
            refreshToken: newRefreshToken,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        return { accessToken, refreshToken: newRefreshToken };
    }
    async logout(refreshToken) {
        await this.sessionRepository.revoke(refreshToken);
    }
};
AuthService = __decorate([
    Injectable(),
    __param(0, Inject('GuardianRepository')),
    __param(1, Inject('SessionRepository')),
    __param(2, Inject('PasswordHashService')),
    __param(3, Inject('TokenService')),
    __metadata("design:paramtypes", [Object, Object, Object, Object])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map