import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { MfaService } from '../application/mfa.service.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { RequireMFA } from '../guards/require-mfa.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';
import { Inject } from '@nestjs/common';
import type { UserRepository } from '../../identity/domain/interfaces.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';
import { MfaVerifyTokenDto, MfaEnableDto } from './dtos/administration.dto.js';

@ApiTags('admin - MFA')
@Controller('api/v1/admin/mfa')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class MfaController {
  constructor(
    private readonly mfaService: MfaService,
    @Inject('UserRepository') private readonly userRepository: UserRepository,
  ) {}

  @Post('setup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Generate an MFA secret (TOTP) for the authenticated administrator',
  })
  @ApiResponse({ status: 200, description: 'MFA secret generated' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  async setup(@Request() req: AuthenticatedRequest) {
    const userId = req.user!.sub;
    const email = req.user!.email;
    const secret = this.mfaService.generateSecret();
    const qrCodeUrl = this.mfaService.generateQrCodeUrl(email, secret);

    // Persist the generated secret as pending on the authenticated user's record.
    // The secret is NOT yet activated: mfaEnabled stays false until `enable` verifies a TOTP token.
    await this.userRepository.update({
      where: { id: userId },
      data: { mfaSecret: secret },
    });

    return {
      secret,
      qrCodeUrl,
      message:
        'Scannez le QR code avec votre appli d\'authentification (Google Authenticator, Authy, etc.)',
    };
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify a TOTP MFA token' })
  @ApiResponse({ status: 200, description: 'Token verified' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  async verify(
    @Body(new ValidationPipe()) dto: MfaVerifyTokenDto,
  ) {
    const valid = this.mfaService.verifyToken(dto.token, dto.secret);
    return { valid };
  }

  @Post('enable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Enable MFA for the authenticated administrator',
  })
  @ApiResponse({ status: 200, description: 'MFA enabled' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  async enable(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: MfaEnableDto,
  ) {
    const userId = req.user!.sub;
    const valid = this.mfaService.verifyToken(dto.token, dto.secret);
    if (!valid) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/invalid-token',
        title: 'Invalid token',
        status: 400,
        detail: 'Token MFA invalide.',
        code: 'INVALID_TOKEN',
      });
    }

    // Persist MFA activation on the authenticated user's record.
    // The userId comes from the verified Firebase token (req.user), never from the body.
    await this.userRepository.update({
      where: { id: userId },
      data: { mfaEnabled: true, mfaSecret: dto.secret },
    });

    return { mfaEnabled: true };
  }

  @Post('disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Disable MFA for the authenticated administrator',
  })
  @ApiResponse({ status: 200, description: 'MFA disabled' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  @RequireMFA()
  async disable(@Request() req: AuthenticatedRequest) {
    const userId = req.user!.sub;

    // Deactivate MFA and clear the stored secret.
    await this.userRepository.update({
      where: { id: userId },
      data: { mfaEnabled: false, mfaSecret: null },
    });

    return { mfaEnabled: false };
  }
}
