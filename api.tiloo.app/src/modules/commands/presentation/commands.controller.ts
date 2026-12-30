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
import { CommandsService, CommandType, CommandStatus } from '../application/commands.service.js';
import {
  CommandDto,
  CreateCommandDto,
  UpdateCommandDto,
  CommandAckDto,
  CreateCommandAckDto,
} from './dtos/commands.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('commands')
@Controller('api/v1/commands')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class CommandsController {
  constructor(private readonly commandsService: CommandsService) {}

  @Get()
  @ApiOperation({ summary: 'List commands' })
  @ApiResponse({ status: 200, type: [CommandDto] })
  async list(@Request() req: AuthenticatedRequest): Promise<CommandDto[]> {
    const commands = await this.commandsService.listByFamily(req.user!.familyId);
    return commands.map((c) => this.toDto(c));
  }

  @Get(':commandId')
  @ApiOperation({ summary: 'Get command by ID' })
  @ApiResponse({ status: 200, type: CommandDto })
  async getById(@Param('commandId') commandId: string, @Request() req: AuthenticatedRequest): Promise<CommandDto> {
    const command = await this.commandsService.getById(commandId, req.user!.familyId);
    return this.toDto(command);
  }

  @Post()
  @ApiOperation({ summary: 'Create command' })
  @ApiResponse({ status: 201, type: CommandDto })
  async create(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreateCommandDto,
  ): Promise<CommandDto> {
    const command = await this.commandsService.create({
      deviceId: dto.deviceId,
      type: dto.type as CommandType,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      policyVersion: dto.policyVersion,
      familyId: req.user!.familyId,
    });
    return this.toDto(command);
  }

  @Patch(':commandId')
  @ApiOperation({ summary: 'Update command' })
  @ApiResponse({ status: 200, type: CommandDto })
  async update(
    @Param('commandId') commandId: string,
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: UpdateCommandDto,
  ): Promise<CommandDto> {
    const command = await this.commandsService.update(commandId, {
      type: dto.type as CommandType,
      status: dto.status as CommandStatus,
      result: dto.result,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      policyVersion: dto.policyVersion,
    }, req.user!.familyId);
    return this.toDto(command);
  }

  @Post(':commandId/ack')
  @ApiOperation({ summary: 'Acknowledge command' })
  @ApiResponse({ status: 201, type: CommandAckDto })
  async acknowledge(
    @Param('commandId') commandId: string,
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreateCommandAckDto,
  ): Promise<CommandAckDto> {
    const ack = await this.commandsService.acknowledge(commandId, dto.deviceId, req.user!.familyId);
    return this.toAckDto(ack);
  }

  private toDto(command: any): CommandDto {
    return {
      id: command.id,
      deviceId: command.deviceId,
      type: command.type,
      status: command.status,
      result: command.result,
      expiresAt: command.expiresAt,
      policyVersion: command.policyVersion,
      createdAt: command.createdAt,
      updatedAt: command.updatedAt,
    };
  }

  private toAckDto(ack: any): CommandAckDto {
    return {
      id: ack.id,
      commandId: ack.commandId,
      deviceId: ack.deviceId,
      acknowledgedAt: ack.acknowledgedAt,
    };
  }
}
