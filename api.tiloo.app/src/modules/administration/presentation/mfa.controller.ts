import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { MfaService } from '../application/mfa.service.js';
import { MfaProofService } from '../application/mfa-proof.service.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { RequireMFA } from '../guards/require-mfa.decorator.js';
import { SkipMfaProof } from '../guards/require-mfa.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';
import { Inject } from '@nestjs/common';
import type { UserRepository } from '../../identity/domain/interfaces.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';
import { MfaVerifyDto, MfaEnableDto } from './dtos/administration.dto.js';

@ApiTags('admin - MFA')
@Controller('api/v1/admin/mfa')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class MfaController {
  constructor(
    private readonly mfaService: MfaService,
    @Inject('UserRepository') private readonly userRepository: UserRepository,
    private readonly mfaProofService: MfaProofService,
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
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('Administrator not found');
    if (user.mfaEnabled) {
      throw new ConflictException('MFA is already enabled');
    }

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
  @SkipMfaProof()
  async verify(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: MfaVerifyDto,
  ) {
    const user = await this.userRepository.findById(req.user!.sub);
    if (!user?.mfaSecret) throw new NotFoundException('MFA setup not found');
    const valid = this.mfaService.verifyToken(dto.token, user.mfaSecret);
    if (!valid || !user.mfaEnabled) return { valid };
    return { valid, ...(await this.mfaProofService.issue(user.id)) };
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
    const user = await this.userRepository.findById(userId);
    if (!user?.mfaSecret) throw new NotFoundException('MFA setup not found');
    if (user.mfaEnabled) throw new ConflictException('MFA is already enabled');

    const valid = this.mfaService.verifyToken(dto.token, user.mfaSecret);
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
      data: { mfaEnabled: true },
    });

    return {
      mfaEnabled: true,
      ...(await this.mfaProofService.issue(userId)),
    };
  }

  @Post('disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Disable MFA for the authenticated administrator',
  })
  @ApiResponse({ status: 200, description: 'MFA disabled' })
  @RequirePermission(ADMIN_PERMISSIONS.MFA_CONFIGURE)
  @RequireMFA()
  async disable(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: MfaVerifyDto,
  ) {
    const userId = req.user!.sub;
    const user = await this.userRepository.findById(userId);
    if (!user?.mfaSecret || !this.mfaService.verifyToken(dto.token, user.mfaSecret)) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/invalid-token',
        title: 'Invalid token',
        status: 400,
        detail: 'Token MFA invalide.',
        code: 'INVALID_TOKEN',
      });
    }

    // Deactivate MFA and clear the stored secret.
    await this.userRepository.update({
      where: { id: userId },
      data: { mfaEnabled: false, mfaSecret: null },
    });

    return { mfaEnabled: false };
  }
}
