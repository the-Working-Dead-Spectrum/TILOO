import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Inject,
} from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import { FirebaseTokenGuard } from './firebase-token.guard.js';
import type { UserRepository } from '../domain/interfaces.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FirebaseAuthGuard extends FirebaseTokenGuard {
  constructor(
    firebaseAdmin: FirebaseAdminService,
    @Inject('UserRepository') private readonly userRepository: UserRepository,
  ) {
    super(firebaseAdmin);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // D'abord, vérification du token Firebase via le parent
    await super.canActivate(context);

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user || !user.firebaseUid) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/forbidden',
        title: 'Forbidden',
        status: 403,
        detail: 'Utilisateur non authentifié.',
        code: 'USER_NOT_AUTHENTICATED',
      });
    }

    // 1. Chercher par firebase_uid d'abord
    let dbUser = await this.userRepository.findByFirebaseUid(user.firebaseUid);

    // 2. Si pas trouvé, chercher par email (cas où l'UID a changé)
    if (!dbUser) {
      dbUser = await this.userRepository.findByEmail(user.email);
    }

    // 3. Si toujours pas trouvé, créer automatiquement l'utilisateur
    if (!dbUser) {
      dbUser = await this.userRepository.create({
        firebaseUid: user.firebaseUid,
        email: user.email,
        emailVerified: user.emailVerified ?? false,
      });
    }

    if (dbUser.status !== 'active') {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/forbidden',
        title: 'Forbidden',
        status: 403,
        detail: 'Compte désactivé.',
        code: 'ACCOUNT_NOT_ALLOWED',
      });
    }

    // 4. Mettre à jour le firebase_uid si celui du token est différent
    if (dbUser.firebaseUid !== user.firebaseUid) {
      await this.userRepository.linkFirebaseUid(dbUser.id, user.firebaseUid);
    }

    // Attach the DB user id and the real Firebase UID from the verified token.
    // firebaseUid must reflect the token's UID (identity source of truth), not
    // the (currently empty) DB column, which the Prisma schema does not store yet.
    request.user = {
      sub: dbUser.id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      emailVerified: user.emailVerified,
      role: user.role,
      familyId: dbUser.familyId ?? '',
      type: user.type,
    };

    return true;
  }
}
