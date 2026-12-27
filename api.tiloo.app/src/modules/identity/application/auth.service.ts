import { Injectable, Inject } from '@nestjs/common';
import type {
  AdminRoleRepository,
  UserAdminRoleRepository,
  UserRepository,
  User,
} from '../domain/interfaces.js';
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
} from '../domain/exceptions.js';

export interface SyncFirebaseInput {
  firebaseUid: string;
  email: string;
  emailVerified?: boolean;
}

export interface SyncFirebaseOutput {
  user: User;
  isNewUser: boolean;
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
  deviceId?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject('UserRepository') private readonly userRepository: UserRepository,
    @Inject('AuthProviderRepository') private readonly authProviderRepository: AuthProviderRepository,
    @Inject('SessionRepository') private readonly sessionRepository: SessionRepository,
    @Inject('DevicePushTokenRepository') private readonly pushTokenRepository: DevicePushTokenRepository,
    @Inject('AdminRoleRepository') private readonly adminRoleRepository: AdminRoleRepository,
    @Inject('UserAdminRoleRepository') private readonly userAdminRoleRepository: UserAdminRoleRepository,
  ) {}

  async syncFirebase(input: SyncFirebaseInput): Promise<SyncFirebaseOutput> {
    let user = await this.userRepository.findByFirebaseUid(input.firebaseUid);

    if (user) {
      if (user.status === 'deleted') {
        throw new UserNotFoundException();
      }
      if (user.status === 'suspended') {
        throw new InactiveAccountException();
      }

      // Mettre à jour l'email si changé
      if (user.email !== input.email) {
        user = await this.userRepository.update({
          where: { id: user.id },
          data: { email: input.email },
        });
      }

      // S'assurer qu'un rôle est assigné à l'utilisateur existant
      const adminRole = await this.adminRoleRepository.findByName('super_administrator');
      if (adminRole) {
        const existingRoles = await this.userAdminRoleRepository.findRolesByUserId(user.id);
        if (!existingRoles.includes(adminRole.name)) {
          await this.userAdminRoleRepository.assign(user.id, adminRole.id);
        }
      }

      return { user, isNewUser: false };
    }

    // Vérifier si l'email existe déjà avec un autre firebase_uid
    const existingByEmail = await this.userRepository.findByEmail(input.email);
    if (existingByEmail) {
      // Lier le nouveau firebase_uid au compte existant (cas de liaison de fournisseur)
      user = existingByEmail;
    } else {
      user = await this.userRepository.create({
        firebaseUid: input.firebaseUid,
        email: input.email,
        emailVerified: input.emailVerified ?? false,
      });

      // Assigner le rôle super_administrator aux nouveaux utilisateurs
      const adminRole = await this.adminRoleRepository.findByName('super_administrator');
      if (adminRole) {
        await this.userAdminRoleRepository.assign(user.id, adminRole.id);
      }
    }

    return { user, isNewUser: !existingByEmail };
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
    const existing = await this.pushTokenRepository.findByFcmToken(input.fcmToken);
    if (existing) {
      // Mettre à jour le token existant
      await this.pushTokenRepository.update(existing.id, {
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

  async revokePushToken(fcmToken: string): Promise<void> {
    const existing = await this.pushTokenRepository.findByFcmToken(fcmToken);
    if (existing) {
      await this.pushTokenRepository.revoke(existing.id);
    }
  }
}
