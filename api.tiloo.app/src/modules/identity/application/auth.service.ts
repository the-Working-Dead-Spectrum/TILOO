import { Injectable, Inject } from '@nestjs/common';
import type {
  GuardianRepository,
  SessionRepository,
  PasswordHashService,
  TokenService,
} from '../domain/interfaces.js';
import {
  InvalidCredentialsException,
  GuardianAlreadyExistsException,
  InactiveAccountException,
} from '../domain/exceptions.js';

export interface RegisterInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  guardian: GuardianDto;
}

export interface GuardianDto {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject('GuardianRepository')
    private readonly guardianRepository: GuardianRepository,
    @Inject('SessionRepository')
    private readonly sessionRepository: SessionRepository,
    @Inject('PasswordHashService')
    private readonly passwordHashService: PasswordHashService,
    @Inject('TokenService')
    private readonly tokenService: TokenService,
  ) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    const existing = await this.guardianRepository.findByEmail(input.email);
    if (existing) {
      throw new GuardianAlreadyExistsException(input.email);
    }

    const passwordHash = await this.passwordHashService.hash(input.password);
    // Family creation handled separately; guardian created with a default family
    const guardian = await this.guardianRepository.create({
      email: input.email,
      passwordHash,
      familyId: '', // Will be set by family module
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

  async login(input: LoginInput): Promise<AuthResponse> {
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

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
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

  async logout(refreshToken: string): Promise<void> {
    await this.sessionRepository.revoke(refreshToken);
  }
}
