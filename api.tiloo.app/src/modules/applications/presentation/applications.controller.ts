import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ApplicationService } from '../application/application.service.js';
import {
  AppRuleDto,
  CreateAppRuleDto,
  UpdateAppRuleDto,
  InstalledAppDto,
  UpsertInstalledAppDto,
} from './dtos/application.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';

@ApiTags('applications')
@Controller('api/v1/children/:childId/apps')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class ApplicationsController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Get()
  @ApiOperation({ summary: 'List app rules for child' })
  @ApiResponse({ status: 200, type: [AppRuleDto] })
  async listByChild(@Param('childId') childId: string): Promise<AppRuleDto[]> {
    const rules = await this.applicationService.listByChild(childId);
    return rules.map((r) => this.toDto(r));
  }

  @Post()
  @ApiOperation({ summary: 'Create app rule' })
  @ApiResponse({ status: 201, type: AppRuleDto })
  async create(
    @Param('childId') childId: string,
    @Body(new ValidationPipe()) dto: CreateAppRuleDto,
  ): Promise<AppRuleDto> {
    const rule = await this.applicationService.createAppRule({
      childId,
      policyId: dto.policyId,
      appName: dto.appName,
      packageName: dto.packageName,
      state: dto.state,
      dailyLimit: dto.dailyLimit,
    });
    return this.toDto(rule);
  }

  @Patch(':ruleId')
  @ApiOperation({ summary: 'Update app rule' })
  @ApiResponse({ status: 200, type: AppRuleDto })
  async update(
    @Param('ruleId') ruleId: string,
    @Body(new ValidationPipe()) dto: UpdateAppRuleDto,
  ): Promise<AppRuleDto> {
    const rule = await this.applicationService.updateAppRule(ruleId, {
      appName: dto.appName,
      packageName: dto.packageName,
      state: dto.state,
      dailyLimit: dto.dailyLimit,
    });
    return this.toDto(rule);
  }

  @Delete(':ruleId')
  @ApiOperation({ summary: 'Delete app rule' })
  @ApiResponse({ status: 200, description: 'Deleted' })
  async remove(@Param('ruleId') ruleId: string): Promise<void> {
    await this.applicationService.deleteAppRule(ruleId);
  }

  private toDto(rule: any): AppRuleDto {
    return {
      id: rule.id,
      childId: rule.childId,
      appName: rule.appName,
      packageName: rule.packageName,
      state: rule.state,
      dailyLimit: rule.dailyLimit,
      createdAt: rule.createdAt,
      updatedAt: rule.updatedAt,
    };
  }
}

@ApiTags('devices')
@Controller('api/v1/devices/:deviceId/apps')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class DeviceAppsController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Get()
  @ApiOperation({ summary: 'List installed apps on device' })
  @ApiResponse({ status: 200, type: [InstalledAppDto] })
  async listInstalled(@Param('deviceId') deviceId: string): Promise<InstalledAppDto[]> {
    const apps = await this.applicationService.listInstalledApps(deviceId);
    return apps.map((a) => this.toDto(a));
  }

  @Post()
  @ApiOperation({ summary: 'Upsert installed app' })
  @ApiResponse({ status: 201, type: InstalledAppDto })
  async upsert(
    @Param('deviceId') deviceId: string,
    @Body(new ValidationPipe()) dto: UpsertInstalledAppDto,
  ): Promise<InstalledAppDto> {
    const app = await this.applicationService.upsertInstalledApp({
      deviceId,
      appName: dto.appName,
      packageName: dto.packageName,
      isLaunchable: dto.isLaunchable,
    });
    return this.toDto(app);
  }

  private toDto(app: any): InstalledAppDto {
    return {
      id: app.id,
      deviceId: app.deviceId,
      appName: app.appName,
      packageName: app.packageName,
      isLaunchable: app.isLaunchable,
      firstSeenAt: app.firstSeenAt,
      lastSeenAt: app.lastSeenAt,
    };
  }
}
