import { BadRequestException, Injectable, Inject } from '@nestjs/common';
import type { UserRepository, User } from '../domain/interfaces.js';
import type {
  AuthProviderRepository,
  AuthProvider,
} from '../domain/interfaces.js';
import type {
  SessionRepository,
  Session,
  CreateSessionInput,
} from '../domain/interfaces.js';
import type {
  DevicePushTokenRepository,
} from '../domain/interfaces.js';
import {
  UserNotFoundException,
  InactiveAccountException,
  AccountTypeMismatchException,
  AdminAccountNotProvisionedException,
} from '../domain/exceptions.js';
import { SupabaseOtpService } from '../infrastructure/supabase-otp.service.js';
import { SyncUserDto, SyncFirebaseOutput } from './dto/sync-user.dto.js';

export interface SyncFirebaseInput {
  firebaseUid: string;
  email: string;
  emailVerified?: boolean;
}

export interface LinkProviderInput {
  userId: string;
  provider: 'password' | 'google.com';
  providerUid: string;
  email?: string;
}

export interface UnlinkProviderInput {
  userId: string;
  provider: 'password' | 'google.com';
}

export interface RegisterPushTokenInput {
  userId: string;
  fcmToken: string;
  platform: 'android' | 'ios' | 'web';
  deviceId: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject('UserRepository') private readonly userRepository: UserRepository,
    @Inject('AuthProviderRepository') private readonly authProviderRepository: AuthProviderRepository,
    @Inject('SessionRepository') private readonly sessionRepository: SessionRepository,
    @Inject('DevicePushTokenRepository') private readonly pushTokenRepository: DevicePushTokenRepository,
    private readonly supabaseOtpService: SupabaseOtpService,
  ) {}

  async syncFirebase(input: SyncFirebaseInput): Promise<SyncFirebaseOutput> {
    // 1. Look up by the real Firebase UID carried by the verified token.
    //    The UID comes from the token (req.user), never from the request body.
    let user = await this.userRepository.findByFirebaseUid(input.firebaseUid);

    if (user) {
      if (user.status === 'deleted') {
        throw new UserNotFoundException();
      }
      if (user.status === 'suspended') {
        throw new InactiveAccountException();
      }
      if (user.accountType !== 'parent') {
        throw new AccountTypeMismatchException();
      }

      // Account already linked to this Firebase UID: return its public profile.
      // No role is assigned or modified here: roles come from the database only,
      // and the client can never influence them.
      return { user: this.mapToPublicProfile(user), isNewUser: false };
    }

    const existingByEmail = await this.userRepository.findByEmail(input.email);
    if (existingByEmail) {
      if (existingByEmail.status === 'deleted') {
        throw new UserNotFoundException();
      }
      if (existingByEmail.status === 'suspended') {
        throw new InactiveAccountException();
      }
      if (existingByEmail.accountType !== 'parent') {
        throw new AccountTypeMismatchException();
      }

      const linkedUser = await this.userRepository.linkFirebaseUid(
        existingByEmail.id,
        input.firebaseUid,
      );
      return { user: this.mapToPublicProfile(linkedUser), isNewUser: false };
    }

    // 3. No existing account: create one from the verified token.
    user = await this.userRepository.create({
      firebaseUid: input.firebaseUid,
      email: input.email,
      emailVerified: input.emailVerified,
      status: 'pending',
      accountType: 'parent',
    });

    // No super_administrator (or any admin) role is assigned automatically.
    return { user: this.mapToPublicProfile(user), isNewUser: true };
  }

  async syncAdmin(input: SyncFirebaseInput): Promise<SyncFirebaseOutput> {
    let user = await this.userRepository.findByFirebaseUid(input.firebaseUid);
    if (user) {
      if (user.accountType !== 'admin') {
        throw new AccountTypeMismatchException();
      }
      if (user.status === 'deleted') throw new UserNotFoundException();
      if (user.status === 'suspended') throw new InactiveAccountException();
      return { user: this.mapToPublicProfile(user), isNewUser: false };
    }

    const existingByEmail = await this.userRepository.findByEmail(input.email);
    if (!existingByEmail) {
      throw new AdminAccountNotProvisionedException();
    }
    if (existingByEmail.accountType !== 'admin') {
      throw new AccountTypeMismatchException();
    }
    if (existingByEmail.status === 'deleted') throw new UserNotFoundException();
    if (existingByEmail.status === 'suspended') throw new InactiveAccountException();
    const linkedUser = await this.userRepository.linkFirebaseUid(
      existingByEmail.id,
      input.firebaseUid,
    );
    return { user: this.mapToPublicProfile(linkedUser), isNewUser: false };
  }

  async activateParent(firebaseUid: string, email: string): Promise<SyncFirebaseOutput> {
    const user = await this.userRepository.findByFirebaseUid(firebaseUid);
    if (!user || user.email !== email) {
      throw new UserNotFoundException();
    }
    if (user.accountType !== 'parent') {
      throw new AccountTypeMismatchException();
    }
    if (user.status === 'deleted') throw new UserNotFoundException();
    if (user.status === 'suspended') throw new InactiveAccountException();
    if (user.status === 'active') {
      return { user: this.mapToPublicProfile(user), isNewUser: false };
    }
    const activated = await this.userRepository.update({
      where: { id: user.id },
      data: { status: 'active', emailVerified: true },
    });
    return { user: this.mapToPublicProfile(activated), isNewUser: false };
  }

  async activateParentWithSupabaseToken(
    accessToken: string,
  ): Promise<SyncFirebaseOutput> {
    const { email } = await this.supabaseOtpService.verifyAccessToken(accessToken);
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UserNotFoundException();
    }
    if (user.accountType !== 'parent') {
      throw new AccountTypeMismatchException();
    }
    if (user.status === 'deleted') throw new UserNotFoundException();
    if (user.status === 'suspended') throw new InactiveAccountException();
    if (user.status === 'active') {
      return { user: this.mapToPublicProfile(user), isNewUser: false };
    }
    const activated = await this.userRepository.update({
      where: { id: user.id },
      data: { status: 'active', emailVerified: true },
    });
    return { user: this.mapToPublicProfile(activated), isNewUser: false };
  }

  /**
   * Maps a domain User to the filtered public profile exposed by /auth/sync.
   * Sensitive fields (mfaSecret, mfaEnabled, mfaType, firebaseUid, role, ...)
   * are deliberately omitted.
   */
  private mapToPublicProfile(user: User): SyncUserDto {
    return {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      status: user.status,
      displayName: user.displayName,
      photoUrl: user.photoUrl,
      phoneNumber: user.phoneNumber,
      familyId: user.familyId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async getUser(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundException();
    }
    if (user.status === 'deleted') {
      throw new UserNotFoundException();
    }
    if (user.status === 'suspended') {
      throw new InactiveAccountException();
    }
    return user;
  }

  async getUserProviders(userId: string): Promise<AuthProvider[]> {
    return this.authProviderRepository.findByUserId(userId);
  }

  async linkProvider(input: LinkProviderInput): Promise<AuthProvider> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new UserNotFoundException();
    }

    // Vérifier que ce provider_uid n'est pas déjà lié à un autre utilisateur
    const existing = await this.authProviderRepository.findByProviderAndUid(
      input.provider,
      input.providerUid,
    );
    if (existing && existing.userId !== input.userId) {
      throw new Error('Ce fournisseur est déjà associé à un autre compte.');
    }

    return this.authProviderRepository.create({
      userId: input.userId,
      provider: input.provider,
      providerUid: input.providerUid,
      email: input.email,
    });
  }

  async unlinkProvider(input: UnlinkProviderInput): Promise<void> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new UserNotFoundException();
    }

    // Empêcher la suppression du dernier fournisseur sans parcours de remplacement
    const providers = await this.authProviderRepository.findByUserId(input.userId);
    if (providers.length <= 1) {
      throw new Error('Impossible de supprimer le seul fournisseur d\'authentification. Ajoutez-en un nouveau d\'abord.');
    }

    await this.authProviderRepository.remove(input.userId, input.provider);
  }

  async createSession(input: CreateSessionInput): Promise<Session> {
    return this.sessionRepository.create(input);
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.sessionRepository.revoke(sessionId);
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.sessionRepository.revokeAllForUser(userId);
  }

  async registerPushToken(input: RegisterPushTokenInput): Promise<void> {
    if (!input.deviceId) {
      throw new BadRequestException('A deviceId is required to register a push token');
    }
    const existing = await this.pushTokenRepository.findByFcmToken(input.userId, input.fcmToken);
    if (existing) {
      // Mettre à jour le token existant
      await this.pushTokenRepository.update(input.userId, existing.id, {
        userId: input.userId,
        deviceId: input.deviceId,
        status: 'active',
      });
    } else {
      await this.pushTokenRepository.create({
        userId: input.userId,
        fcmToken: input.fcmToken,
        platform: input.platform,
        deviceId: input.deviceId,
      });
    }
  }

  async revokePushToken(userId: string, fcmToken: string): Promise<void> {
    const existing = await this.pushTokenRepository.findByFcmToken(userId, fcmToken);
    if (existing) {
      await this.pushTokenRepository.revoke(userId, existing.id);
    }
  }
}
