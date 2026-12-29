import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from '../application/audit.service.js';
import { AuditEntryDto, AuditFilterDto } from './dtos/audit.dto.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('audit')
@Controller('api/v1/audit')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'List audit entries' })
  @ApiResponse({ status: 200, type: [AuditEntryDto] })
  async findAll(
    @Request() req: AuthenticatedRequest,
    @Query(new ValidationPipe()) filter: AuditFilterDto,
  ): Promise<AuditEntryDto[]> {
    const entries = await this.auditService.findAll({
      familyId: req.user!.familyId,
      guardianId: filter.guardianId,
      action: filter.action,
      startDate: filter.startDate ? new Date(filter.startDate) : undefined,
      endDate: filter.endDate ? new Date(filter.endDate) : undefined,
      limit: filter.limit,
      offset: filter.offset,
    }, req.user!.familyId);
    return entries.map((e) => this.toDto(e));
  }
  private toDto(entry: any): AuditEntryDto {
    return {
      id: entry.id,
      familyId: entry.familyId,
      guardianId: entry.guardianId,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      details: entry.details,
      createdAt: entry.createdAt,
    };
  }
}
