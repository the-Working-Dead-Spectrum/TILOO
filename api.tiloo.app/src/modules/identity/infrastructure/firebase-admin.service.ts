import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FirebaseAdminService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseAdminService.name);
  private admin: any;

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
      const adminModule = await import('firebase-admin');
      const admin: any = adminModule.default || adminModule;
      this.admin = admin;
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      this.logger.log('Firebase Admin SDK initialized');
    } catch (err) {
      this.logger.error('Failed to initialize Firebase Admin SDK', err instanceof Error ? err.stack : String(err));
    }
  }

  async verifyIdToken(idToken: string): Promise<any> {
    if (!this.admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return this.admin.auth().verifyIdToken(idToken, true);
  }

  async revokeRefreshTokens(uid: string): Promise<void> {
    if (!this.admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return this.admin.auth().revokeRefreshTokens(uid);
  }

  async getUser(uid: string): Promise<any> {
    if (!this.admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return this.admin.auth().getUser(uid);
  }
}
