import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

const MFA_PROOF_ISSUER = 'tiloo-api';
const MFA_PROOF_AUDIENCE = 'tiloo-admin';
const MFA_PROOF_TTL_SECONDS = 15 * 60;

@Injectable()
export class MfaProofService {
  private readonly jwtService: JwtService;

  constructor(config: ConfigService) {
    const secret = config.get<string>('app.jwt.secret');
    if (!secret) throw new Error('JWT_SECRET environment variable is required');
    this.jwtService = new JwtService({ secret });
  }

  async issue(userId: string): Promise<{ proof: string; expiresAt: string }> {
    const proof = await this.jwtService.signAsync(
      { purpose: 'mfa' },
      {
        subject: userId,
        issuer: MFA_PROOF_ISSUER,
        audience: MFA_PROOF_AUDIENCE,
        algorithm: 'HS256',
        expiresIn: MFA_PROOF_TTL_SECONDS,
      },
    );
    return {
      proof,
      expiresAt: new Date(Date.now() + MFA_PROOF_TTL_SECONDS * 1000).toISOString(),
    };
  }

  async verify(proof: string, userId: string): Promise<boolean> {
    try {
      const payload = await this.jwtService.verifyAsync<{ purpose?: string; sub?: string }>(
        proof,
        { issuer: MFA_PROOF_ISSUER, audience: MFA_PROOF_AUDIENCE, algorithms: ['HS256'] },
      );
      return payload.purpose === 'mfa' && payload.sub === userId;
    } catch {
      return false;
    }
  }
}
