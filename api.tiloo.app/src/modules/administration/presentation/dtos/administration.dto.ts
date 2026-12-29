import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsDateString,
  IsArray,
  IsEmail,
  IsUUID,
  IsNotEmpty,
  ArrayNotEmpty,
  IsInt,
  Min,
  Max,
  IsDate,
} from 'class-validator';

// ============================================================================
// Existing DTOs (preserved from original)
// ============================================================================

export class FamilyDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  name?: string;

  @ApiProperty()
  timezone: string;

  @ApiProperty()
  isSuspended: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class AdminFamilyFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isSuspended?: boolean;
}

export class AuditLogDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  familyId?: string;

  @ApiPropertyOptional()
  guardianId?: string;

  @ApiProperty()
  action: string;

  @ApiPropertyOptional()
  entity?: string;

  @ApiPropertyOptional()
  entityId?: string;

  @ApiPropertyOptional()
  details?: any;

  @ApiProperty()
  createdAt: Date;
}

export class AdminAuditFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  auteurId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cible?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

// ============================================================================
// Families & Devices DTOs
// ============================================================================

export class FamilyDetailDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  emailMasked: string;

  @ApiProperty()
  accountState: 'active' | 'suspended';

  @ApiProperty({ type: [Object] })
  devices: any[];

  @ApiPropertyOptional()
  lastSyncAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class FamilySearchFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  isSuspended?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class SuspendFamilyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  motif: string;
}

export class ReactivateFamilyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  motif: string;
}

export class RevokeDeviceDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  motif: string;
}

export class ResendEmailDto {
  @ApiProperty()
  @IsEmail()
  email: string;
}

// ============================================================================
// Team DTOs
// ============================================================================

export class TeamMemberDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ type: [String] })
  roles: string[];

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  mfaEnabled: boolean;

  @ApiPropertyOptional()
  lastLoginAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class InviteAdminDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  roles: string[];
}

export class UpdateRolesDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  roles: string[];
}

export class DeactivateAdminDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  motif: string;
}

export class MfaSetupDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  secret?: string;
}

export class MfaVerifyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class MfaVerifyTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class MfaEnableDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  token: string;
}

// ============================================================================
// Dashboard DTOs
// ============================================================================

export class KpiDto {
  @ApiProperty()
  indicator: string;

  @ApiProperty()
  value: number;

  @ApiProperty()
  masked: boolean;

  @ApiProperty()
  periodeCalcul: string;

  @ApiProperty()
  dateDerniereActualisation: Date;
}

export class DashboardKpiFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  indicator?: string;
}

// ============================================================================
// Content DTOs
// ============================================================================

export class ContentItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  category: string;

  @ApiProperty()
  ageBand: string;

  @ApiProperty()
  language: string;

  @ApiProperty()
  url: string;

  @ApiPropertyOptional()
  rightsProof?: string;

  @ApiProperty()
  status: 'brouillon' | 'relecture' | 'publie' | 'retire';

  @ApiPropertyOptional()
  previewUrl?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  publishedAt?: Date;

  @ApiPropertyOptional()
  withdrawnAt?: Date;
}

export class ContentFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['brouillon', 'relecture', 'publie', 'retire'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ageBand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  language?: string;
}

export class CreateContentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  ageBand: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  language: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rightsProof?: string;
}

export class UpdateContentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ageBand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rightsProof?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['brouillon', 'relecture', 'publie', 'retire'])
  status?: 'brouillon' | 'relecture' | 'publie' | 'retire';
}

export class PublishContentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  rightsProof: string;
}

// ============================================================================
// Sites DTOs
// ============================================================================

export class SiteDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  url: string;

  @ApiProperty()
  ageBand: string;

  @ApiProperty()
  category: string;

  @ApiProperty()
  status: 'propose' | 'signale' | 'retire';

  @ApiProperty()
  reportCount: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class SiteFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['propose', 'signale', 'retire'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ageBand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;
}

export class SiteReportFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  siteId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['ouvert', 'traite', 'rejete'])
  status?: string;
}

export class CreateSiteDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  ageBand: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  category: string;
}

export class UpdateSiteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ageBand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['propose', 'signale', 'retire'])
  status?: 'propose' | 'signale' | 'retire';
}

export class SiteReportDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  siteId: string;

  @ApiPropertyOptional()
  reporterId?: string;

  @ApiProperty()
  reason: string;

  @ApiProperty()
  status: 'ouvert' | 'traite' | 'rejete';

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  processedAt?: Date;
}

export class ProcessSiteReportDto {
  @ApiProperty()
  @IsEnum(['traite', 'rejete'])
  status: 'traite' | 'rejete';
}

// ============================================================================
// Support Tickets DTOs
// ============================================================================

export class TicketDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiPropertyOptional()
  familyId?: string;

  @ApiProperty()
  status: 'ouvert' | 'en_cours' | 'resolu';

  @ApiPropertyOptional()
  assigneeId?: string;

  @ApiProperty()
  createdById: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  resolvedAt?: Date;
}

export class TicketFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['ouvert', 'en_cours', 'resolu'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsUUID()
  assigneeId?: string;
}

export class CreateTicketDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsUUID()
  familyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsUUID()
  assigneeId?: string;
}

export class UpdateTicketDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['ouvert', 'en_cours', 'resolu'])
  status?: 'ouvert' | 'en_cours' | 'resolu';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsUUID()
  assigneeId?: string;
}

export class TicketResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ticketId: string;

  @ApiProperty()
  authorId: string;

  @ApiProperty()
  authorEmail: string;

  @ApiProperty()
  message: string;

  @ApiProperty()
  createdAt: Date;
}

export class CreateTicketResponseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  message: string;
}

export class AssignTicketDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  assigneeId: string;
}

// ============================================================================
// Compliance / RGPD DTOs
// ============================================================================

export class ComplianceRequestDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  type: 'access' | 'rectification' | 'opposition' | 'erasure' | 'export';

  @ApiProperty()
  requesterId: string;

  @ApiProperty()
  requesterEmail: string;

  @ApiProperty()
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';

  @ApiPropertyOptional()
  motif?: string;

  @ApiProperty()
  identityVerified: boolean;

  @ApiPropertyOptional()
  executedAt?: Date;

  @ApiPropertyOptional()
  proofOfExecution?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class ComplianceRequestFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['access', 'rectification', 'opposition', 'erasure', 'export'])
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['pending', 'in_progress', 'completed', 'rejected'])
  status?: string;
}

export class CreateComplianceRequestDto {
  @ApiProperty()
  @IsEnum(['access', 'rectification', 'opposition', 'erasure', 'export'])
  type: 'access' | 'rectification' | 'opposition' | 'erasure' | 'export';

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  requesterId: string;

  @ApiProperty()
  @IsEmail()
  requesterEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motif?: string;
}

export class UpdateComplianceRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['pending', 'in_progress', 'completed', 'rejected'])
  status?: 'pending' | 'in_progress' | 'completed' | 'rejected';

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  executedAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  proofOfExecution?: string;
}

export class VerifyIdentityDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  identityDocument: string;
}

export class RetentionPolicyDto {
  @ApiProperty()
  dataType: string;

  @ApiProperty()
  durationDays: number;

  @ApiPropertyOptional()
  lastPurgeAt?: Date;
}

export class TermsVersionDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  type: 'cgu' | 'confidentialite';

  @ApiProperty()
  version: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  effectiveFrom: Date;
}

export class AcceptanceProofDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  termsVersionId: string;

  @ApiProperty()
  acceptedAt: Date;
}

export class IncidentDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  severity: 'low' | 'medium' | 'high' | 'critical';

  @ApiProperty()
  status: 'ouvert' | 'en_cours' | 'resolu';

  @ApiProperty()
  reportedAt: Date;

  @ApiPropertyOptional()
  resolvedAt?: Date;
}

export class CreateIncidentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty()
  @IsEnum(['low', 'medium', 'high', 'critical'])
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class ProviderDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  hostingCountry: string;

  @ApiProperty()
  service: string;
}

// ============================================================================
// Operations DTOs
// ============================================================================

export class HealthStatusDto {
  @ApiProperty()
  service: string;

  @ApiProperty()
  status: 'healthy' | 'degraded' | 'down';

  @ApiProperty()
  responseTimeMs: number;

  @ApiProperty()
  lastChecked: Date;
}

export class SyncStatusDto {
  @ApiProperty()
  deviceId: string;

  @ApiProperty()
  lastSyncAt: Date;

  @ApiProperty()
  pendingEvents: number;

  @ApiProperty()
  errors: number;
}

export class NotificationStatusDto {
  @ApiProperty()
  provider: string;

  @ApiProperty()
  status: 'healthy' | 'degraded' | 'down';

  @ApiPropertyOptional()
  lastSentAt?: Date;
}

export class BackupStatusDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  type: 'full' | 'incremental';

  @ApiProperty()
  status: 'success' | 'failed' | 'in_progress';

  @ApiProperty()
  startedAt: Date;

  @ApiPropertyOptional()
  completedAt?: Date;

  @ApiPropertyOptional()
  sizeBytes?: number;
}

export class RestoreTestDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  status: 'success' | 'failed';

  @ApiProperty()
  testedAt: Date;

  @ApiPropertyOptional()
  notes?: string;
}

export class DeviceVersionDto {
  @ApiProperty()
  version: string;

  @ApiProperty()
  deviceCount: number;

  @ApiProperty()
  isMinimumRequired: boolean;
}

export class CompatibleDeviceDto {
  @ApiProperty()
  model: string;

  @ApiProperty()
  osVersion: string;

  @ApiProperty()
  supported: boolean;
}

export class AnnouncementDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  message: string;

  @ApiProperty()
  publishedAt: Date;

  @ApiPropertyOptional()
  expiresAt?: Date;
}

export class CreateAnnouncementDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: Date;
}
