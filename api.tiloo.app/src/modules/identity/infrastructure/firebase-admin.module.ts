import { Module, Global } from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    FirebaseAdminService,
    {
      provide: 'FIREBASE_ADMIN',
      useFactory: async (configService: ConfigService) => {
        const service = new FirebaseAdminService(configService);
        return service;
      },
      inject: [ConfigService],
    },
  ],
  exports: [FirebaseAdminService, 'FIREBASE_ADMIN'],
})
export class FirebaseAdminModule {}
