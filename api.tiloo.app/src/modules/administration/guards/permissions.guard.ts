import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminPermissionService } from '../application/admin-permission.service.js';
import { MfaProofService } from '../application/mfa-proof.service.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';
import type { AdminPermission } from '../common/permissions.js';
import { SKIP_MFA_PROOF } from './require-mfa.decorator.js';

export const REQUIRE_PERMISSION = 'require_permission';
export const REQUIRE_MFA = 'require_mfa';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly permissionService: AdminPermissionService,
    private readonly reflector: Reflector,
    private readonly mfaProofService: MfaProofService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermission =
      this.reflector.get<AdminPermission | undefined>(REQUIRE_PERMISSION, context.getHandler()) ??
      this.reflector.get<AdminPermission | undefined>(REQUIRE_PERMISSION, context.getClass());
    const requireMfa =
      this.reflector.get<boolean | undefined>(REQUIRE_MFA, context.getHandler()) ??
      this.reflector.get<boolean | undefined>(REQUIRE_MFA, context.getClass());
    const skipMfaProof =
      this.reflector.get<boolean | undefined>(SKIP_MFA_PROOF, context.getHandler()) ??
      this.reflector.get<boolean | undefined>(SKIP_MFA_PROOF, context.getClass());

    if (!requiredPermission && !requireMfa) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;
    if (!user?.sub) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/forbidden',
        title: 'Forbidden',
        status: 403,
        detail: 'Utilisateur non authentifi\u00e9.',
        code: 'USER_NOT_AUTHENTICATED',
      });
    }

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

    if (requireMfa && !user.mfaEnabled) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/mfa-required',
        title: 'Double authentification requise',
        status: 403,
        detail: 'La double authentification (MFA) est obligatoire pour acc\u00e9der \u00e0 cette ressource.',
        code: 'MFA_REQUIRED',
      });
    }

    if (user.mfaEnabled && !skipMfaProof) {
      const proof = request.headers['x-mfa-proof'];
      const isValid = typeof proof === 'string' && await this.mfaProofService.verify(proof, user.sub);
      if (!isValid) {
        throw new Rfc9457Exception({
          type: 'https://api.tiloo.app/errors/mfa-proof-required',
          title: 'Vérification MFA requise',
          status: 403,
          detail: 'Veuillez vérifier votre code MFA pour poursuivre.',
          code: 'MFA_PROOF_REQUIRED',
        });
      }
    }

    if (requiredPermission) {
      request.adminAccess = true;
    }

    return true;
  }
}
