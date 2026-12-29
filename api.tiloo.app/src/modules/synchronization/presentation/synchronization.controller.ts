import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SynchronizationService } from '../application/synchronization.service.js';
import {
  SyncEventDto,
  CreateSyncEventDto,
  OutboxDto,
  CreateOutboxDto,
} from './dtos/synchronization.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('synchronization')
@Controller('api/v1/sync')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class SynchronizationController {
  constructor(private readonly synchronizationService: SynchronizationService) {}

  @Get('events/:deviceId')
  @ApiOperation({ summary: 'List sync events for device' })
  @ApiResponse({ status: 200, type: [SyncEventDto] })
  async listEvents(@Param('deviceId') deviceId: string, @Request() req: AuthenticatedRequest): Promise<SyncEventDto[]> {
    const events = await this.synchronizationService.listEventsByDevice(deviceId, req.user!.familyId);
    return events.map((e) => this.toEventDto(e));
  }

  @Post('events')
  @ApiOperation({ summary: 'Create sync event' })
  @ApiResponse({ status: 201, type: SyncEventDto })
  async createEvent(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreateSyncEventDto,
  ): Promise<SyncEventDto> {
    const event = await this.synchronizationService.createEvent({
      deviceId: dto.deviceId,
      type: dto.type,
      occurredAt: new Date(dto.occurredAt),
      schemaVersion: dto.schemaVersion,
      payload: dto.payload,
      familyId: req.user!.familyId,
    });
    return this.toEventDto(event);
  }

  @Patch('events/:eventId/processed')
  @ApiOperation({ summary: 'Mark event as processed' })
  @ApiResponse({ status: 200, description: 'Marked' })
  async markProcessed(@Param('eventId') eventId: string, @Request() req: AuthenticatedRequest): Promise<void> {
    await this.synchronizationService.markEventProcessed(eventId, req.user!.familyId);
  }

  @Get('outbox/unpublished')
  @ApiOperation({ summary: 'Get unpublished outbox entries' })
  @ApiResponse({ status: 200, type: [OutboxDto] })
  async getUnpublished(): Promise<OutboxDto[]> {
    const entries = await this.synchronizationService.getUnpublishedOutbox();
    return entries.map((e) => this.toOutboxDto(e));
  }

  @Post('outbox')
  @ApiOperation({ summary: 'Create outbox entry' })
  @ApiResponse({ status: 201, type: OutboxDto })
  async createOutbox(
    @Body(new ValidationPipe()) dto: CreateOutboxDto,
  ): Promise<OutboxDto> {
    const entry = await this.synchronizationService.createOutboxEntry({
      aggregateType: dto.aggregateType,
      aggregateId: dto.aggregateId,
      type: dto.type,
      payload: dto.payload,
    });
    return this.toOutboxDto(entry);
  }

  @Patch('outbox/:outboxId/published')
  @ApiOperation({ summary: 'Mark outbox entry as published' })
  @ApiResponse({ status: 200, description: 'Marked' })
  async markPublished(@Param('outboxId') outboxId: string): Promise<void> {
    await this.synchronizationService.markOutboxPublished(outboxId);
  }

  private toEventDto(event: any): SyncEventDto {
    return {
      id: event.id,
      deviceId: event.deviceId,
      type: event.type,
      occurredAt: event.occurredAt,
      schemaVersion: event.schemaVersion,
      payload: event.payload,
      processedAt: event.processedAt,
      createdAt: event.createdAt,
    };
  }

  private toOutboxDto(entry: any): OutboxDto {
    return {
      id: entry.id,
      aggregateType: entry.aggregateType,
      aggregateId: entry.aggregateId,
      type: entry.type,
      payload: entry.payload,
      published: entry.published,
      publishedAt: entry.publishedAt,
      createdAt: entry.createdAt,
    };
  }
}
