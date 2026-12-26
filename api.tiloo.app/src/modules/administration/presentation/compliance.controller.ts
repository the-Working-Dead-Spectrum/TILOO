import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ComplianceService } from '../application/compliance.service.js';
import {
  ComplianceRequestDto,
  ComplianceRequestFilterDto,
  CreateComplianceRequestDto,
  UpdateComplianceRequestDto,
  VerifyIdentityDto,
  RetentionPolicyDto,
  TermsVersionDto,
  AcceptanceProofDto,
  IncidentDto,
  CreateIncidentDto,
  ProviderDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - conformit\u00e9 et donn\u00e9es personnelles')
@Controller('api/v1/admin/compliance')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Get('requests')
  @ApiOperation({ summary: 'Liste des demandes RGPD' })
  @ApiResponse({ status: 200, type: [ComplianceRequestDto] })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_REQUEST_READ)
  async listRequests(
    @Query(new ValidationPipe()) filter: ComplianceRequestFilterDto,
  ): Promise<ComplianceRequestDto[]> {
    return this.complianceService.listRequests({
      type: filter.type,
      status: filter.status,
    });
  }

  @Get('requests/:requestId')
  @ApiOperation({ summary: 'D\u00e9tail d\u2019une demande' })
  @ApiResponse({ status: 200, type: ComplianceRequestDto })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_REQUEST_READ)
  async getRequest(@Param('requestId') requestId: string): Promise<ComplianceRequestDto> {
    return this.complianceService.getRequest(requestId);
  }

  @Post('requests')
  @ApiOperation({ summary: 'Cr\u00e9er une demande RGPD' })
  @ApiResponse({ status: 201, type: ComplianceRequestDto })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_REQUEST_CREATE)
  async createRequest(
    @Body(new ValidationPipe()) dto: CreateComplianceRequestDto,
  ): Promise<ComplianceRequestDto> {
    return this.complianceService.createRequest({
      type: dto.type,
      requesterId: dto.requesterId,
      requesterEmail: dto.requesterEmail,
      motif: dto.motif,
    });
  }

  @Patch('requests/:requestId')
  @ApiOperation({ summary: 'Traiter une demande' })
  @ApiResponse({ status: 200, type: ComplianceRequestDto })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_REQUEST_PROCESS)
  async updateRequest(
    @Param('requestId') requestId: string,
    @Body(new ValidationPipe()) dto: UpdateComplianceRequestDto,
  ): Promise<ComplianceRequestDto> {
    return this.complianceService.updateRequest(requestId, {
      status: dto.status,
      identityVerified: dto.identityVerified,
      executedAt: dto.executedAt ? new Date(dto.executedAt) : undefined,
      proofOfExecution: dto.proofOfExecution,
    });
  }

  @Post('requests/:requestId/verify-identity')
  @ApiOperation({ summary: 'V\u00e9rifier l\u2019identit\u00e9 du demandeur' })
  @ApiResponse({ status: 200, type: ComplianceRequestDto })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_IDENTITY_VERIFY)
  async verifyIdentity(
    @Param('requestId') requestId: string,
    @Body(new ValidationPipe()) dto: VerifyIdentityDto,
  ): Promise<ComplianceRequestDto> {
    return this.complianceService.verifyIdentity(requestId, dto.identityDocument);
  }

  @Get('retention')
  @ApiOperation({ summary: 'Dur\u00e9es de conservation' })
  @ApiResponse({ status: 200, type: [RetentionPolicyDto] })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_RETENTION_READ)
  async getRetentionPolicies(): Promise<RetentionPolicyDto[]> {
    return this.complianceService.getRetentionPolicies();
  }

  @Get('terms-versions')
  @ApiOperation({ summary: 'Versions des CGU et politique de confidentialit\u00e9' })
  @ApiResponse({ status: 200, type: [TermsVersionDto] })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_VERSIONS_MANAGE)
  async getTermsVersions(): Promise<TermsVersionDto[]> {
    return this.complianceService.getTermsVersions();
  }

  @Get('acceptance-proofs')
  @ApiOperation({ summary: 'Preuves d\u2019acceptation' })
  @ApiResponse({ status: 200, type: [AcceptanceProofDto] })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_VERSIONS_MANAGE)
  async getAcceptanceProofs(
    @Query('versionId') versionId?: string,
  ): Promise<AcceptanceProofDto[]> {
    return this.complianceService.getAcceptanceProofs(versionId);
  }

  @Get('incidents')
  @ApiOperation({ summary: 'Liste des incidents' })
  @ApiResponse({ status: 200, type: [IncidentDto] })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_INCIDENTS_READ)
  async getIncidents(): Promise<IncidentDto[]> {
    return this.complianceService.getIncidents();
  }

  @Post('incidents')
  @ApiOperation({ summary: 'Enregistrer un incident' })
  @ApiResponse({ status: 201, type: IncidentDto })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_INCIDENTS_READ)
  async createIncident(
    @Body(new ValidationPipe()) dto: CreateIncidentDto,
  ): Promise<IncidentDto> {
    return this.complianceService.createIncident({
      title: dto.title,
      description: dto.description,
      severity: dto.severity,
    });
  }

  @Get('providers')
  @ApiOperation({ summary: 'Prestataires et pays d\u2019h\u00e9bergement' })
  @ApiResponse({ status: 200, type: [ProviderDto] })
  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_PROVIDERS_READ)
  async getProviders(): Promise<ProviderDto[]> {
    return this.complianceService.getProviders();
  }
}
