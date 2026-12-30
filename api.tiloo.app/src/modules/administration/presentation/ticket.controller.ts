import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TicketService } from '../application/ticket.service.js';
import {
  TicketDto,
  TicketFilterDto,
  CreateTicketDto,
  UpdateTicketDto,
  TicketResponseDto,
  CreateTicketResponseDto,
  AssignTicketDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - support')
@Controller('api/v1/admin/support/tickets')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des tickets de support' })
  @ApiResponse({ status: 200, type: [TicketDto] })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_READ)
  async list(
    @Query(new ValidationPipe()) filter: TicketFilterDto,
  ): Promise<TicketDto[]> {
    return this.ticketService.listTickets({
      status: filter.status,
      assigneeId: filter.assigneeId,
    });
  }

  @Get(':ticketId')
  @ApiOperation({ summary: 'D\u00e9tail d\u2019un ticket' })
  @ApiResponse({ status: 200, type: TicketDto })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_READ)
  async get(@Param('ticketId') ticketId: string): Promise<TicketDto> {
    return this.ticketService.getTicket(ticketId);
  }

  @Post()
  @ApiOperation({ summary: 'Cr\u00e9er un ticket' })
  @ApiResponse({ status: 201, type: TicketDto })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_CREATE)
  async create(
    @Body(new ValidationPipe()) dto: CreateTicketDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<TicketDto> {
    return this.ticketService.createTicket({
      title: dto.title,
      description: dto.description,
      familyId: dto.familyId,
      assigneeId: dto.assigneeId,
      createdById: req.user!.sub,
    });
  }

  @Patch(':ticketId')
  @ApiOperation({ summary: 'Modifier un ticket' })
  @ApiResponse({ status: 200, type: TicketDto })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_STATUS_CHANGE)
  async update(
    @Param('ticketId') ticketId: string,
    @Body(new ValidationPipe()) dto: UpdateTicketDto,
  ): Promise<TicketDto> {
    return this.ticketService.updateTicket(ticketId, {
      title: dto.title,
      description: dto.description,
      status: dto.status,
      assigneeId: dto.assigneeId,
    });
  }

  @Patch(':ticketId/assign')
  @ApiOperation({ summary: 'Affecter un ticket' })
  @ApiResponse({ status: 200, type: TicketDto })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_ASSIGN)
  async assign(
    @Param('ticketId') ticketId: string,
    @Body(new ValidationPipe()) dto: AssignTicketDto,
    @Request() _req: AuthenticatedRequest,
  ): Promise<TicketDto> {
    return this.ticketService.updateTicket(ticketId, {
      assigneeId: dto.assigneeId,
    });
  }

  @Get(':ticketId/responses')
  @ApiOperation({ summary: 'Liste des r\u00e9ponses d\u2019un ticket' })
  @ApiResponse({ status: 200, type: [TicketResponseDto] })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_READ)
  async listResponses(@Param('ticketId') ticketId: string): Promise<TicketResponseDto[]> {
    return this.ticketService.getTicketResponses(ticketId);
  }

  @Post(':ticketId/responses')
  @ApiOperation({ summary: 'Cr\u00e9er une r\u00e9ponse' })
  @ApiResponse({ status: 201, type: TicketResponseDto })
  @RequirePermission(ADMIN_PERMISSIONS.TICKET_RESPOND)
  async createResponse(
    @Param('ticketId') ticketId: string,
    @Body(new ValidationPipe()) dto: CreateTicketResponseDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<TicketResponseDto> {
    return this.ticketService.createTicketResponse(
      { ticketId, message: dto.message },
      req.user!.sub,
      req.user!.email,
    );
  }
}
