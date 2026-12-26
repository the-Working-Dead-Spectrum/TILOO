import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminAuditService } from '../application/audit.service.js';
import { AuditLogDto, AdminAuditFilterDto } from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - audit et s\u00e9curit\u00e9')
@Controller('api/v1/admin/audit')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly auditService: AdminAuditService) {}

  @Get()
  @ApiOperation({ summary: 'Consultation du journal d\u2019audit' })
  @ApiResponse({ status: 200, type: [AuditLogDto] })
  @RequirePermission(ADMIN_PERMISSIONS.AUDIT_READ)
  async listLogs(
    @Query(new ValidationPipe()) filter: AdminAuditFilterDto,
    @Request() _req: AuthenticatedRequest,
  ): Promise<AuditLogDto[]> {
    const logs = await this.auditService.listLogs({
      auteurId: filter.auteurId,
      action: filter.action,
      cible: filter.cible,
      startDate: filter.startDate,
      endDate: filter.endDate,
      limit: filter.limit ? parseInt(filter.limit, 10) : undefined,
      offset: filter.offset ? parseInt(filter.offset, 10) : undefined,
    });
    return logs.map((l) => ({
      id: l.id,
      auteurId: l.auteurId,
      auteurEmail: l.auteurEmail,
      action: l.action,
      cible: l.cible,
      motif: l.motif,
      createdAt: l.date,
      ip: l.ip,
    }));
  }
}
