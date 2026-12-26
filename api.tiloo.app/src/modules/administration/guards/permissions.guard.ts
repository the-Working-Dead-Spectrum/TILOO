import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminPermissionService } from '../application/admin-permission.service.js';
import { Inject } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';
import type { AdminPermission } from '../common/permissions.js';

export const REQUIRE_PERMISSION = 'require_permission';
export const REQUIRE_MFA = 'require_mfa';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly permissionService: AdminPermissionService,
    private readonly reflector: Reflector,
    @Inject('UserRepository') private readonly userRepository: any,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermission =
      this.reflector.get<AdminPermission | undefined>(
        REQUIRE_PERMISSION,
        context.getHandler(),
      ) ??
      this.reflector.get<AdminPermission | undefined>(
        REQUIRE_PERMISSION,
        context.getClass(),
      );

    const requireMfa =
      this.reflector.get<boolean | undefined>(REQUIRE_MFA, context.getHandler()) ??
      this.reflector.get<boolean | undefined>(REQUIRE_MFA, context.getClass());

    if (!requiredPermission && !requireMfa) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user || !user.sub) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/forbidden',
        title: 'Forbidden',
        status: 403,
        detail: 'Utilisateur non authentifi\u00e9.',
        code: 'USER_NOT_AUTHENTICATED',
      });
    }

    // Vérification de la permission
    if (requiredPermission) {
      const hasPerm = await this.permissionService.hasPermission(user.sub, requiredPermission);

      if (!hasPerm) {
        throw new Rfc9457Exception({
          type: 'https://api.tiloo.app/errors/forbidden',
          title: 'Forbidden',
          status: 403,
          detail: `Permission requise : ${requiredPermission}`,
          code: 'INSUFFICIENT_PERMISSIONS',
        });
      }
    }

    // Vérification de la MFA
    if (requireMfa) {
      const dbUser = await this.userRepository.findById(user.sub);
      if (!dbUser || !dbUser.mfaEnabled) {
        throw new Rfc9457Exception({
          type: 'https://api.tiloo.app/errors/mfa-required',
          title: 'Double authentification requise',
          status: 403,
          detail: 'La double authentification (MFA) est obligatoire pour acc\u00e9der \u00e0 cette ressource.',
          code: 'MFA_REQUIRED',
        });
      }
    }

    return true;
  }
}
