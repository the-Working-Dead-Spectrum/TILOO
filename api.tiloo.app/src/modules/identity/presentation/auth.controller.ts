import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Delete,
  Param,
  Get,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from '../application/auth.service.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../infrastructure/firebase-auth.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import {
  SyncFirebaseBodyDto,
  SyncFirebaseOutput,
} from '../application/dto/sync-user.dto.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@ApiTags('auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('sync')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Synchronise a Firebase user with TILOO' })
  @ApiResponse({ status: 200, description: 'User synchronized' })
  @ApiResponse({ status: 401, description: 'Missing or invalid Firebase token' })
  @ApiResponse({ status: 403, description: 'Identity mismatch or email not verified' })
  async syncFirebase(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) body?: SyncFirebaseBodyDto,
  ): Promise<SyncFirebaseOutput> {
    // Identity is extracted from the verified Firebase token, never from the body.
    const token = req.user;
    if (!token) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/unauthorized',
        title: 'Unauthorized',
        status: 401,
        detail: 'Utilisateur non authentifié.',
        code: 'USER_NOT_AUTHENTICATED',
      });
    }
    const firebaseUid = token.firebaseUid;
    const email = token.email;
    const emailVerified = token.emailVerified ?? false;

    if (!firebaseUid) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/unauthorized',
        title: 'Unauthorized',
        status: 401,
        detail: 'Utilisateur non authentifié.',
        code: 'USER_NOT_AUTHENTICATED',
      });
    }

    // Reject conflicting identity information supplied by the client. The body
    // may only repeat the token's own email/firebaseUid; anything else is an
    // attempted impersonation / privilege escalation and is refused.
    if (body?.firebaseUid !== undefined && body.firebaseUid !== firebaseUid) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/identity-mismatch',
        title: 'Forbidden',
        status: 403,
        detail:
          'The firebaseUid in the request body does not match the authenticated token.',
        code: 'IDENTITY_MISMATCH',
      });
    }
    if (body?.email !== undefined && body.email !== email) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/identity-mismatch',
        title: 'Forbidden',
        status: 403,
        detail: 'The email in the request body does not match the authenticated token.',
        code: 'IDENTITY_MISMATCH',
      });
    }

    return this.authService.syncFirebase({
      firebaseUid,
      email,
      emailVerified,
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
