import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { TokenService } from '../domain/interfaces.js';
export declare class JwtTokenService implements TokenService {
    private readonly jwtService;
    private readonly configService;
    constructor(jwtService: JwtService, configService: ConfigService);
    generateAccessToken(payload: {
        sub: string;
        email: string;
        role: string;
    }): Promise<string>;
    generateRefreshToken(payload: {
        sub: string;
        email: string;
        role: string;
    }): Promise<string>;
    verifyToken(token: string): Promise<{
        sub: string;
        email: string;
        role: string;
        type: string;
    } | null>;
}
