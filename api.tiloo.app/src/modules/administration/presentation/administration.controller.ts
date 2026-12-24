import {
  Controller,
  Get,
  Patch,
  Query,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdministrationService } from '../application/administration.service.js';
import {
  FamilyDto,
  AdminFamilyFilterDto,
  AuditLogDto,
  AdminAuditFilterDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/auth/guards/jwt-auth.guard.js';

@ApiTags('administration')
@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdministrationController {
  constructor(private readonly administrationService: AdministrationService) {}

  @Get('families')
  @ApiOperation({ summary: 'Search families' })
  @ApiResponse({ status: 200, type: [FamilyDto] })
  async findAllFamilies(
    @Query(new ValidationPipe()) filter: AdminFamilyFilterDto,
  ): Promise<FamilyDto[]> {
    const families = await this.administrationService.findAllFamilies({
      search: filter.search,
      isSuspended: filter.isSuspended,
    });
    return families.map((f) => this.toFamilyDto(f));
  }

  @Patch('families/:familyId/suspend')
  @ApiOperation({ summary: 'Suspend a family' })
  @ApiResponse({ status: 200, description: 'Suspended' })
  async suspendFamily(@Param('familyId') familyId: string): Promise<void> {
    await this.administrationService.suspendFamily(familyId);
  }

  @Get('audit')
  @ApiOperation({ summary: 'Get audit logs' })
  @ApiResponse({ status: 200, type: [AuditLogDto] })
  async findAuditLogs(
    @Query(new ValidationPipe()) filter: AdminAuditFilterDto,
  ): Promise<AuditLogDto[]> {
    const logs = await this.administrationService.findAuditLogs({
      familyId: filter.familyId,
      guardianId: filter.guardianId,
      action: filter.action,
      startDate: filter.startDate,
      endDate: filter.endDate,
    });
    return logs.map((l) => this.toAuditLogDto(l));
  }

  private toFamilyDto(family: any): FamilyDto {
    return {
      id: family.id,
      name: family.name,
      timezone: family.timezone,
      isSuspended: family.isSuspended,
      createdAt: family.createdAt,
      updatedAt: family.updatedAt,
    };
  }

  private toAuditLogDto(log: any): AuditLogDto {
    return {
      id: log.id,
      familyId: log.familyId,
      guardianId: log.guardianId,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId,
      details: log.details,
      createdAt: log.createdAt,
    };
  }
}
