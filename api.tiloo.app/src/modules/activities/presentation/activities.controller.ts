import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ActivitiesService } from '../application/activities.service.js';
import { ActivityDto, CreateActivityDto } from './dtos/activities.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';

@ApiTags('activities')
@Controller('api/v1/activities')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get('child/:childId')
  @ApiOperation({ summary: 'List activities for child' })
  @ApiResponse({ status: 200, type: [ActivityDto] })
  async listByChild(@Param('childId') childId: string): Promise<ActivityDto[]> {
    const activities = await this.activitiesService.listByChild(childId);
    return activities.map((a) => this.toDto(a));
  }

  @Get('device/:deviceId')
  @ApiOperation({ summary: 'List activities for device' })
  @ApiResponse({ status: 200, type: [ActivityDto] })
  async listByDevice(@Param('deviceId') deviceId: string): Promise<ActivityDto[]> {
    const activities = await this.activitiesService.listByDevice(deviceId);
    return activities.map((a) => this.toDto(a));
  }

  @Post()
  @ApiOperation({ summary: 'Create activity' })
  @ApiResponse({ status: 201, type: ActivityDto })
  async create(
    @Body(new ValidationPipe()) dto: CreateActivityDto,
  ): Promise<ActivityDto> {
    const activity = await this.activitiesService.create({
      childId: dto.childId,
      deviceId: dto.deviceId,
      type: dto.type,
      occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : undefined,
      payload: dto.payload,
    });
    return this.toDto(activity);
  }

  private toDto(activity: any): ActivityDto {
    return {
      id: activity.id,
      childId: activity.childId,
      deviceId: activity.deviceId,
      type: activity.type,
      occurredAt: activity.occurredAt,
      payload: activity.payload,
      createdAt: activity.createdAt,
    };
  }
}
