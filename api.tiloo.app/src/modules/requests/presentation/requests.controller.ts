import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Headers,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ChildRequestService } from '../application/child-request.service.js';
import { CreateChildRequestDto, ChildRequestDto } from './dto/child-request.dto.js';
import { DecideChildRequestDto } from './dto/decide-child-request.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('requests')
@Controller('api/v1')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class RequestsController {
  constructor(private readonly requestService: ChildRequestService) {}

  @Get('children/:childId/requests')
  @ApiOperation({ summary: 'List requests for a child' })
  @ApiResponse({ status: 200, type: [ChildRequestDto] })
  async listByChild(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<ChildRequestDto[]> {
    return this.requestService.listByChild(childId, req.user!.familyId);
  }

  @Post('children/:childId/requests')
  @ApiOperation({ summary: 'Create a request for a child' })
  @ApiResponse({ status: 201, type: ChildRequestDto })
  async create(
    @Param('childId') childId: string,
    @Body(new ValidationPipe()) dto: CreateChildRequestDto,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Request() req: AuthenticatedRequest,
  ): Promise<ChildRequestDto> {
    return this.requestService.create(
      childId,
      req.user!.familyId,
      dto,
      idempotencyKey,
      req.user!.sub,
    );
  }

  @Get('requests')
  @ApiOperation({ summary: 'List all requests for the family' })
  @ApiResponse({ status: 200, type: [ChildRequestDto] })
  async list(@Request() req: AuthenticatedRequest): Promise<ChildRequestDto[]> {
    return this.requestService.listByFamily(req.user!.familyId);
  }

  @Patch('requests/:requestId/decision')
  @ApiOperation({ summary: 'Approve or deny a request' })
  @ApiResponse({ status: 200, type: ChildRequestDto })
  async decide(
    @Param('requestId') requestId: string,
    @Body(new ValidationPipe()) dto: DecideChildRequestDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<ChildRequestDto> {
    return this.requestService.decide(requestId, req.user!.familyId, req.user!.sub, dto);
  }

  @Post('requests/:requestId/cancel')
  @ApiOperation({ summary: 'Cancel a pending request' })
  @ApiResponse({ status: 200, type: ChildRequestDto })
  async cancel(
    @Param('requestId') requestId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<ChildRequestDto> {
    return this.requestService.cancel(requestId, req.user!.familyId, req.user!.sub);
  }
}