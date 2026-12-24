import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './presentation/auth.controller.js';
import { AuthService } from './application/auth.service.js';
import { PrismaGuardianRepository } from './infrastructure/prisma-guardian.repository.js';
import { PrismaSessionRepository } from './infrastructure/prisma-session.repository.js';
import { Argon2PasswordHashService } from './infrastructure/argon2-password-hash.service.js';
import { JwtTokenService } from './infrastructure/jwt-token.service.js';
import { JwtAccessStrategy } from '../../shared/infrastructure/auth/strategies/jwt-access.strategy.js';
import { JwtRefreshStrategy } from '../../shared/infrastructure/auth/strategies/jwt-refresh.strategy.js';
import { Rfc9457ExceptionFilter } from '../../shared/presentation/exceptions/rfc9457.exception.filter.js';
import { ValidationPipe } from '../../shared/presentation/pipes/validation.pipe.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt-access' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('app.jwt.secret');
        const accessTtl = configService.get<string>('app.jwt.accessTokenTtl');
        return {
          secret,
          signOptions: {
            expiresIn: accessTtl as unknown as number,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    PrismaService,
    AuthService,
    { provide: 'GuardianRepository', useClass: PrismaGuardianRepository },
    { provide: 'SessionRepository', useClass: PrismaSessionRepository },
    { provide: 'PasswordHashService', useClass: Argon2PasswordHashService },
    { provide: 'TokenService', useClass: JwtTokenService },
    JwtAccessStrategy,
    JwtRefreshStrategy,
    Rfc9457ExceptionFilter,
    ValidationPipe,
  ],
  exports: [AuthService],
})
export class IdentityModule {}
