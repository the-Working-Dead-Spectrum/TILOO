import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type Auth, type DecodedIdToken, type UserRecord } from 'firebase-admin/auth';
import { JWT } from 'google-auth-library';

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
            credential: new JWT({
              email: clientEmail,
              key: privateKey,
              projectId,
              scopes: ['https://www.googleapis.com/auth/cloud-platform'],
            }) as any,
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
