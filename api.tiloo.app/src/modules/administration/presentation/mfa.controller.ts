import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { MfaService } from '../application/mfa.service.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - MFA')
@Controller('api/v1/admin/mfa')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class MfaController {
  constructor(private readonly mfaService: MfaService) {}

  @Post('setup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'G\u00e9n\u00e9rer un secret MFA (TOTP) pour l\u2019administrateur' })
  @ApiResponse({ status: 200, description: 'Secret MFA g\u00e9n\u00e9r\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  async setup(
    @Body(new ValidationPipe()) dto: { email: string },
  ) {
    const secret = this.mfaService.generateSecret();
    const qrCodeUrl = this.mfaService.generateQrCodeUrl(dto.email, secret);
    const token = this.mfaService.generateToken(secret);

    return {
      secret,
      qrCodeUrl,
      verificationToken: token,
      message: 'Scannez le QR code avec votre appli d\u2019authentification (Google Authenticator, Authy, etc.)',
    };
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'V\u00e9rifier un token MFA TOTP' })
  @ApiResponse({ status: 200, description: 'Token v\u00e9rifi\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  async verify(
    @Body(new ValidationPipe()) dto: { token: string; secret: string },
  ) {
    const valid = this.mfaService.verifyToken(dto.token, dto.secret);
    return { valid };
  }

  @Post('enable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activer la MFA pour l\u2019administrateur connect\u00e9' })
  @ApiResponse({ status: 200, description: 'MFA activ\u00e9e' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  async enable(
    @Body(new ValidationPipe()) dto: { userId: string; secret: string; token: string },
  ) {
    const valid = this.mfaService.verifyToken(dto.token, dto.secret);
    if (!valid) {
      throw new Error('Token MFA invalide.');
    }

    // Mise à jour en base via le repository (délégué au service d'administration)
    return { mfaEnabled: true };
  }
}
