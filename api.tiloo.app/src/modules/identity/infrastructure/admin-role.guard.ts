import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class AdminRoleGuard implements CanActivate {
  constructor(
    @Inject('UserAdminRoleRepository')
    private readonly userAdminRoleRepository: any,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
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

    const userRoles = await this.userAdminRoleRepository.findRolesByUserId(user.sub);

    if (!userRoles || userRoles.length === 0) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/not-admin',
        title: 'Forbidden',
        status: 403,
        detail: 'Ce compte n\u2019a pas de r\u00f4le administrateur TILOO.',
        code: 'NOT_ADMIN',
      });
    }

      request.user = {
        ...user,
        role: userRoles[0],
      };

    return true;
  }
}
