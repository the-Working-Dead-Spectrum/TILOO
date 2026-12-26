import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Delete,
  Param,
  Get,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from '../application/auth.service.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../infrastructure/firebase-auth.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Request } from '@nestjs/common';

@ApiTags('auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Synchroniser un utilisateur Firebase avec TILOO' })
  @ApiResponse({ status: 200, description: 'Utilisateur synchronisé' })
  async syncFirebase(
    @Body(new ValidationPipe()) dto: {
      firebaseUid: string;
      email: string;
      emailVerified?: boolean;
    },
  ) {
    return this.authService.syncFirebase({
      firebaseUid: dto.firebaseUid,
      email: dto.email,
      emailVerified: dto.emailVerified,
    });
  }

  @Get('providers')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Récupérer les fournisseurs d\'authentification associés' })
  @ApiResponse({ status: 200, description: 'Liste des fournisseurs' })
  async getProviders(@Request() req: AuthenticatedRequest) {
    return this.authService.getUserProviders(req.user!.sub);
  }

  @Post('providers/link')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Lier un fournisseur d\'authentification au compte' })
  @ApiResponse({ status: 201, description: 'Fournisseur lié' })
  async linkProvider(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: {
      provider: 'password' | 'google.com';
      providerUid: string;
      email?: string;
    },
  ) {
    return this.authService.linkProvider({
      userId: req.user!.sub,
      provider: dto.provider,
      providerUid: dto.providerUid,
      email: dto.email,
    });
  }

  @Delete('providers/:provider')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dissocier un fournisseur d\'authentification' })
  @ApiResponse({ status: 200, description: 'Fournisseur dissocié' })
  async unlinkProvider(
    @Request() req: AuthenticatedRequest,
    @Param('provider') provider: 'password' | 'google.com',
  ) {
    return this.authService.unlinkProvider({
      userId: req.user!.sub,
      provider,
    });
  }

  @Post('logout')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Révoquer la session courante' })
  @ApiResponse({ status: 200, description: 'Session révoquée' })
  async logout(@Request() req: AuthenticatedRequest) {
    return this.authService.revokeAllSessions(req.user!.sub);
  }
}

@ApiTags('devices')
@Controller('api/v1/devices/push-tokens')
export class PushTokenController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Enregistrer ou actualiser un token FCM' })
  @ApiResponse({ status: 201, description: 'Token FCM enregistré' })
  async registerPushToken(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: {
      fcmToken: string;
      platform: 'android' | 'ios' | 'web';
      deviceId?: string;
    },
  ) {
    return this.authService.registerPushToken({
      userId: req.user!.sub,
      fcmToken: dto.fcmToken,
      platform: dto.platform,
      deviceId: dto.deviceId,
    });
  }

  @Delete(':fcmToken')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Révoquer un token FCM' })
  @ApiResponse({ status: 200, description: 'Token FCM révoqué' })
  async revokePushToken(
    @Param('fcmToken') fcmToken: string,
  ) {
    return this.authService.revokePushToken(fcmToken);
  }
}
