import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FirebaseTokenGuard implements CanActivate {
  constructor(private readonly firebaseAdmin: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw this.unauthorized('TOKEN_MISSING');
    }

    try {
      const token = await this.firebaseAdmin.verifyIdToken(header.substring(7));
      request.user = {
        sub: token.uid,
        firebaseUid: token.uid,
        email: token.email ?? '',
        emailVerified: token.email_verified ?? false,
        role: 'user',
        familyId: '',
        type: 'firebase',
      };
      return true;
    } catch {
      throw this.unauthorized('TOKEN_INVALID');
    }
  }

  private unauthorized(code: string) {
    return new Rfc9457Exception({
      type: 'https://api.tiloo.app/errors/unauthorized',
      title: 'Unauthorized',
      status: 401,
      detail: 'Token Firebase manquant ou invalide.',
      code,
    });
  }
}
