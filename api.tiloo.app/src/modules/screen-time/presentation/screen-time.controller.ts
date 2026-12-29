import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ScreenTimeService } from '../application/screen-time.service.js';
import {
  TimeGrantDto,
  CreateTimeGrantDto,
  UpdateTimeGrantDto,
  UsageSessionDto,
  CreateUsageSessionDto,
} from './dtos/screen-time.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('screen-time')
@Controller('api/v1/children/:childId/screen-time')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class ScreenTimeController {
  constructor(private readonly screenTimeService: ScreenTimeService) {}

  @Get('grants')
  @ApiOperation({ summary: 'List time grants for child' })
  @ApiResponse({ status: 200, type: [TimeGrantDto] })
  async listGrants(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<TimeGrantDto[]> {
    const grants = await this.screenTimeService.listGrantsByChild(childId, req.user!.familyId);
    return grants.map((g) => this.toGrantDto(g));
  }

  @Post('grants')
  @ApiOperation({ summary: 'Create time grant' })
  @ApiResponse({ status: 201, type: TimeGrantDto })
  async createGrant(
    @Param('childId') childId: string,
    @Body(new ValidationPipe()) dto: CreateTimeGrantDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<TimeGrantDto> {
    const grant = await this.screenTimeService.createGrant({
      childId,
      grantedBy: req.user!.sub,
      minutes: dto.minutes,
      expiresAt: new Date(dto.expiresAt),
    }, req.user!.familyId);
    return this.toGrantDto(grant);
  }

  @Patch('grants/:grantId')
  @ApiOperation({ summary: 'Update time grant' })
  @ApiResponse({ status: 200, type: TimeGrantDto })
  async updateGrant(
    @Param('grantId') grantId: string,
    @Body(new ValidationPipe()) dto: UpdateTimeGrantDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<TimeGrantDto> {
    const grant = await this.screenTimeService.updateGrant(grantId, {
      minutes: dto.minutes,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      isUsed: dto.isUsed,
    }, req.user!.familyId);
    return this.toGrantDto(grant);
  }

  @Delete('grants/:grantId')
  @ApiOperation({ summary: 'Delete time grant' })
  @ApiResponse({ status: 200, description: 'Deleted' })
  async deleteGrant(
    @Param('grantId') grantId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.screenTimeService.deleteGrant(grantId, req.user!.familyId);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'List usage sessions for child' })
  @ApiResponse({ status: 200, type: [UsageSessionDto] })
  async listSessions(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<UsageSessionDto[]> {
    const sessions = await this.screenTimeService.listSessionsByChild(childId, req.user!.familyId);
    return sessions.map((s) => this.toSessionDto(s));
  }

  @Post('sessions')
  @ApiOperation({ summary: 'Create usage session' })
  @ApiResponse({ status: 201, type: UsageSessionDto })
  async createSession(
    @Param('childId') childId: string,
    @Body(new ValidationPipe()) dto: CreateUsageSessionDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<UsageSessionDto> {
    const session = await this.screenTimeService.createSession({
      childId,
      deviceId: dto.deviceId,
      appName: dto.appName,
      startAt: new Date(dto.startAt),
      endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      duration: dto.duration,
    }, req.user!.familyId);
    return this.toSessionDto(session);
  }

  private toGrantDto(grant: any): TimeGrantDto {
    return {
      id: grant.id,
      childId: grant.childId,
      grantedBy: grant.grantedBy,
      minutes: grant.minutes,
      expiresAt: grant.expiresAt,
      isUsed: grant.isUsed,
      createdAt: grant.createdAt,
    };
  }

  private toSessionDto(session: any): UsageSessionDto {
    return {
      id: session.id,
      childId: session.childId,
      deviceId: session.deviceId,
      appName: session.appName,
      startAt: session.startAt,
      endAt: session.endAt,
      duration: session.duration,
      createdAt: session.createdAt,
    };
  }
}
