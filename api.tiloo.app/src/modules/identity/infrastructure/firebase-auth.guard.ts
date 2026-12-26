import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { FirebaseAdminService } from '../infrastructure/firebase-admin.service.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private readonly firebaseAdmin: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/token-missing',
        title: 'Unauthorized',
        status: 401,
        detail: 'Firebase ID Token requis.',
        code: 'TOKEN_MISSING',
      });
    }

    const idToken = authHeader.substring(7);

    try {
      const decodedToken: any = await this.firebaseAdmin.verifyIdToken(idToken);

      request.user = {
        sub: decodedToken.uid,
        email: decodedToken.email ?? '',
        role: 'user',
        familyId: '',
        type: 'firebase',
      };

      return true;
    } catch {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/token-invalid',
        title: 'Unauthorized',
        status: 401,
        detail: 'Firebase ID Token invalide ou expir\u00e9.',
        code: 'TOKEN_INVALID',
      });
    }
  }
}
