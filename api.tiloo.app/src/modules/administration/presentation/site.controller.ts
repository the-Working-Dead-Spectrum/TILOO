import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SiteService } from '../application/site.service.js';
import {
  SiteDto,
  SiteFilterDto,
  CreateSiteDto,
  UpdateSiteDto,
  SiteReportDto,
  ProcessSiteReportDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - sites et applications')
@Controller('api/v1/admin/sites')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des sites (propos\u00e9s, signal\u00e9s, retir\u00e9s)' })
  @ApiResponse({ status: 200, type: [SiteDto] })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_READ)
  async list(
    @Query(new ValidationPipe()) filter: SiteFilterDto,
  ): Promise<SiteDto[]> {
    return this.siteService.listSites({
      status: filter.status,
      ageBand: filter.ageBand,
      category: filter.category,
    });
  }

  @Get(':siteId')
  @ApiOperation({ summary: 'D\u00e9tail d\u2019un site' })
  @ApiResponse({ status: 200, type: SiteDto })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_READ)
  async get(@Param('siteId') siteId: string): Promise<SiteDto> {
    return this.siteService.getSite(siteId);
  }

  @Post()
  @ApiOperation({ summary: 'Ajouter un site' })
  @ApiResponse({ status: 201, type: SiteDto })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_CREATE)
  async create(
    @Body(new ValidationPipe()) dto: CreateSiteDto,
  ): Promise<SiteDto> {
    return this.siteService.createSite({
      name: dto.name,
      url: dto.url,
      ageBand: dto.ageBand,
      category: dto.category,
    });
  }

  @Patch(':siteId')
  @ApiOperation({ summary: 'Modifier un site' })
  @ApiResponse({ status: 200, type: SiteDto })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_UPDATE)
  async update(
    @Param('siteId') siteId: string,
    @Body(new ValidationPipe()) dto: UpdateSiteDto,
  ): Promise<SiteDto> {
    return this.siteService.updateSite(siteId, {
      name: dto.name,
      url: dto.url,
      ageBand: dto.ageBand,
      category: dto.category,
      status: dto.status,
    });
  }

  @Delete(':siteId')
  @ApiOperation({ summary: 'Retirer un site' })
  @ApiResponse({ status: 200, description: 'Site retir\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_DELETE)
  async delete(@Param('siteId') siteId: string): Promise<void> {
    await this.siteService.deleteSite(siteId);
  }

  @Get('reports')
  @ApiOperation({ summary: 'Liste des signalements de sites' })
  @ApiResponse({ status: 200, type: [SiteReportDto] })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_REPORT_READ)
  async listReports(
    @Query(new ValidationPipe()) filter: { siteId?: string; status?: string },
  ): Promise<SiteReportDto[]> {
    return this.siteService.listReports({
      siteId: filter.siteId,
      status: filter.status as any,
    });
  }

  @Post('reports/:reportId/process')
  @ApiOperation({ summary: 'Traiter un signalement (sans identit\u00e9 enfant)' })
  @ApiResponse({ status: 200, type: SiteReportDto })
  @RequirePermission(ADMIN_PERMISSIONS.SITE_REPORT_PROCESS)
  async processReport(
    @Param('reportId') reportId: string,
    @Body(new ValidationPipe()) dto: ProcessSiteReportDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<SiteReportDto> {
    return this.siteService.processReport(reportId, dto.status, req.user!.sub);
  }
}
