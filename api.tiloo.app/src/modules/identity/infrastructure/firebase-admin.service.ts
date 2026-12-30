import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type Auth, type DecodedIdToken, type UserRecord } from 'firebase-admin/auth';

@Injectable()
export class FirebaseAdminService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseAdminService.name);
  private auth?: Auth;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const projectId = this.configService.get<string>('app.firebase.projectId');
    const clientEmail = this.configService.get<string>('app.firebase.clientEmail');
    const privateKey = this.configService.get<string>('app.firebase.privateKey')?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      this.logger.warn('Firebase configuration incomplete - Firebase Auth will not work');
      return;
    }

    try {
      const app = getApps().length
        ? getApp()
        : initializeApp({
            credential: cert({ projectId, clientEmail, privateKey }),
            projectId,
          });
      this.auth = getAuth(app);
      this.logger.log('Firebase Admin SDK initialized');
    } catch (err) {
      this.logger.error('Failed to initialize Firebase Admin SDK', err instanceof Error ? err.stack : String(err));
    }
  }

  private get client(): Auth {
    if (!this.auth) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return this.auth;
  }

  verifyIdToken(idToken: string): Promise<DecodedIdToken> {
    return this.client.verifyIdToken(idToken, true);
  }

  revokeRefreshTokens(uid: string): Promise<void> {
    return this.client.revokeRefreshTokens(uid);
  }

  getUser(uid: string): Promise<UserRecord> {
    return this.client.getUser(uid);
  }
}
