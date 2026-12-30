import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthController, PushTokenController } from './presentation/auth.controller.js';
import { AuthService } from './application/auth.service.js';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository.js';
import { PrismaAuthProviderRepository } from './infrastructure/prisma-auth-provider.repository.js';
import { PrismaSessionRepository } from './infrastructure/prisma-session.repository.js';
import { PrismaDevicePushTokenRepository } from './infrastructure/prisma-device-push-token.repository.js';
import { PrismaAdminRoleRepository } from './infrastructure/prisma-admin-role.repository.js';
import { PrismaPermissionRepository } from './infrastructure/prisma-permission.repository.js';
import { PrismaAdminRolePermissionRepository } from './infrastructure/prisma-admin-role-permission.repository.js';
import { PrismaUserAdminRoleRepository } from './infrastructure/prisma-user-admin-role.repository.js';
import { FirebaseAdminModule } from './infrastructure/firebase-admin.module.js';
import { FirebaseAuthGuard } from './infrastructure/firebase-auth.guard.js';
import { FirebaseTokenGuard } from './infrastructure/firebase-token.guard.js';
import { Rfc9457ExceptionFilter } from '../../shared/presentation/exceptions/rfc9457.exception.filter.js';
import { ValidationPipe } from '../../shared/presentation/pipes/validation.pipe.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
import { SupabaseOtpService } from './infrastructure/supabase-otp.service.js';

@Global()
@Module({
  imports: [ConfigModule, FirebaseAdminModule],
  controllers: [AuthController, PushTokenController],
  providers: [
    PrismaService,
    AuthService,
    { provide: 'UserRepository', useClass: PrismaUserRepository },
    { provide: 'AuthProviderRepository', useClass: PrismaAuthProviderRepository },
    { provide: 'SessionRepository', useClass: PrismaSessionRepository },
    { provide: 'DevicePushTokenRepository', useClass: PrismaDevicePushTokenRepository },
    { provide: 'AdminRoleRepository', useClass: PrismaAdminRoleRepository },
    { provide: 'PermissionRepository', useClass: PrismaPermissionRepository },
    { provide: 'AdminRolePermissionRepository', useClass: PrismaAdminRolePermissionRepository },
    { provide: 'UserAdminRoleRepository', useClass: PrismaUserAdminRoleRepository },
    FirebaseAuthGuard,
    FirebaseTokenGuard,
    SupabaseOtpService,
    Rfc9457ExceptionFilter,
    ValidationPipe,
  ],
  exports: [
    AuthService,
    'UserRepository',
    'AuthProviderRepository',
    'SessionRepository',
    'DevicePushTokenRepository',
    'AdminRoleRepository',
    'PermissionRepository',
    'AdminRolePermissionRepository',
    'UserAdminRoleRepository',
    FirebaseAuthGuard,
    FirebaseTokenGuard,
    SupabaseOtpService,
  ],
})
export class IdentityModule {}
