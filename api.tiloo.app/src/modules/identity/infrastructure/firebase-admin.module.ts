import { Module, Global } from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import { ConfigModule } from '@nestjs/config';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    FirebaseAdminService,
    {
      provide: 'FIREBASE_ADMIN',
      useExisting: FirebaseAdminService,
    },
  ],
  exports: [FirebaseAdminService, 'FIREBASE_ADMIN'],
})
export class FirebaseAdminModule {}
