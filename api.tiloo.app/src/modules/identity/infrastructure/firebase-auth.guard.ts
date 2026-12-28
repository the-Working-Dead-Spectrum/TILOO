import {
  Injectable,
  ExecutionContext,
  Inject,
} from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import { FirebaseTokenGuard } from './firebase-token.guard.js';
import type { UserRepository } from '../domain/interfaces.js';
import type { SessionRepository } from '../domain/interfaces.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FirebaseAuthGuard extends FirebaseTokenGuard {
  constructor(
    firebaseAdmin: FirebaseAdminService,
    @Inject('UserRepository') private readonly userRepository: UserRepository,
    @Inject('SessionRepository')
    private readonly sessionRepository: SessionRepository,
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

    // 1. Chercher par firebase_uid uniquement (source de vérité = token Firebase)
    let dbUser = await this.userRepository.findByFirebaseUid(user.firebaseUid);

    // 2. Si pas trouvé, accès refusé (pas de rattachement par e-mail non vérifié)
    if (!dbUser) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/user-not-found',
        title: 'User not found',
        status: 403,
        detail: 'Aucun compte lié à cet utilisateur Firebase.',
        code: 'USER_NOT_LINKED',
      });
    }

    // 3. Vérifier que le compte est actif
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

    // 5. Session revocation (S2-02): if the user has sessions and all are revoked,
    //    access is denied. Users with no sessions yet (session system not used)
    //    are allowed — the check becomes effective once sessions are created.
    const allSessions = await this.sessionRepository.findAllByUser(dbUser.id);
    if (allSessions.length > 0) {
      const activeSessions = await this.sessionRepository.findActiveByUser(dbUser.id);
      if (activeSessions.length === 0) {
        throw new Rfc9457Exception({
          type: 'https://api.tiloo.app/errors/forbidden',
          title: 'Forbidden',
          status: 403,
          detail:
            'Toutes les sessions sont révoquées. Veuillez vous reconnecter.',
          code: 'NO_ACTIVE_SESSION',
        });
      }
    }

    // Attach the DB user id, the real Firebase UID from the verified token,
    // and the familyId from the guardian's family membership.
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
