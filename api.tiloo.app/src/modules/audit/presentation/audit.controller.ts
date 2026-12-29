import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from '../application/audit.service.js';
import { AuditEntryDto, AuditFilterDto, CreateAuditEntryDto } from './dtos/audit.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('audit')
@Controller('api/v1/audit')
@UseGuards(FirebaseAuthGuard)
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

  @Post()
  @ApiOperation({ summary: 'Create audit entry' })
  @ApiResponse({ status: 201, type: AuditEntryDto })
  async create(
    @Body(new ValidationPipe()) dto: CreateAuditEntryDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<AuditEntryDto> {
    const entry = await this.auditService.create({
      familyId: req.user!.familyId,
      guardianId: dto.guardianId ?? req.user!.sub,
      action: dto.action,
      entity: dto.entity,
      entityId: dto.entityId,
      details: dto.details,
    });
    return this.toDto(entry);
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
