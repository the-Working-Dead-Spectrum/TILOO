import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { TokenService } from '../domain/interfaces.js';

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateAccessToken(payload: {
    sub: string;
    email: string;
    role: string;
  }): Promise<string> {
    return this.jwtService.signAsync(
      { ...payload, type: 'access' },
      {
        secret: this.configService.get<string>('app.jwt.secret')!,
        expiresIn: this.configService
          .get<string>('app.jwt.accessTokenTtl') as unknown as number,
      },
    );
  }

  async generateRefreshToken(payload: {
    sub: string;
    email: string;
    role: string;
  }): Promise<string> {
    return this.jwtService.signAsync(
      { ...payload, type: 'refresh' },
      {
        secret: this.configService.get<string>('app.jwt.secret')!,
        expiresIn: this.configService
          .get<string>('app.jwt.refreshTokenTtl') as unknown as number,
      },
    );
  }

  async verifyToken(token: string): Promise<{
    sub: string;
    email: string;
    role: string;
    type: string;
  } | null> {
    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('app.jwt.secret')!,
      });
      return {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
        type: payload.type,
      };
    } catch {
      return null;
    }
  }
}
