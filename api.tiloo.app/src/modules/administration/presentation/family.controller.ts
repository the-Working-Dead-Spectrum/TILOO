import {
  Controller,
  Get,
  Patch,
  Query,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FamilyService } from '../application/family.service.js';
import {
  FamilyDetailDto,
  FamilySearchFilterDto,
  SuspendFamilyDto,
  ReactivateFamilyDto,
  RevokeDeviceDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('admin - familles et appareils')
@Controller('api/v1/admin/families')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Get()
  @ApiOperation({ summary: 'Rechercher des familles' })
  @ApiResponse({ status: 200, type: [FamilyDetailDto] })
  @RequirePermission(ADMIN_PERMISSIONS.FAMILY_SEARCH)
  async search(
    @Query(new ValidationPipe()) filter: FamilySearchFilterDto,
  ): Promise<FamilyDetailDto[]> {
    return this.familyService.searchFamilies({
      search: filter.search,
      isSuspended: filter.isSuspended,
      limit: filter.limit,
      offset: filter.offset,
    });
  }

  @Get(':familyId')
  @ApiOperation({ summary: 'D\u00e9tail d\u2019une fiche famille (acc\u00e8s motiv\u00e9)' })
  @ApiResponse({ status: 200, type: FamilyDetailDto })
  @RequirePermission(ADMIN_PERMISSIONS.FAMILY_READ)
  async getDetail(
    @Param('familyId') familyId: string,
    @Query('motif') motif: string,
  ): Promise<FamilyDetailDto> {
    return this.familyService.getFamilyDetail(familyId, motif);
  }

  @Patch(':familyId/suspend')
  @ApiOperation({ summary: 'Suspendre une famille avec motif' })
  @ApiResponse({ status: 200, description: 'Famille suspendue' })
  @RequirePermission(ADMIN_PERMISSIONS.FAMILY_SUSPEND)
  async suspend(
    @Param('familyId') familyId: string,
    @Body(new ValidationPipe()) dto: SuspendFamilyDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.familyService.suspendFamily(familyId, dto.motif, {
      userId: req.user!.sub,
      email: req.user!.email,
      ip: req.ip,
    });
  }

  @Patch(':familyId/reactivate')
  @ApiOperation({ summary: 'R\u00e9activer une famille avec motif' })
  @ApiResponse({ status: 200, description: 'Famille r\u00e9activ\u00e9e' })
  @RequirePermission(ADMIN_PERMISSIONS.FAMILY_REACTIVATE)
  async reactivate(
    @Param('familyId') familyId: string,
    @Body(new ValidationPipe()) dto: ReactivateFamilyDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.familyService.reactivateFamily(familyId, dto.motif, {
      userId: req.user!.sub,
      email: req.user!.email,
      ip: req.ip,
    });
  }

  @Patch('devices/:deviceId/revoke')
  @ApiOperation({ summary: 'R\u00e9voquer un appareil' })
  @ApiResponse({ status: 200, description: 'Appareil r\u00e9voqu\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.DEVICE_REVOKE)
  async revokeDevice(
    @Param('deviceId') deviceId: string,
    @Body(new ValidationPipe()) dto: RevokeDeviceDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.familyService.revokeDevice(deviceId, dto.motif, {
      userId: req.user!.sub,
      email: req.user!.email,
      ip: req.ip,
    });
  }
}
