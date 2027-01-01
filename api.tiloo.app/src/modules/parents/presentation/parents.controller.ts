import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ParentsService } from '../application/parents.service.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('parents')
@Controller('api/v1/parents')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class ParentsController {
  constructor(private readonly parentsService: ParentsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get the parent dashboard' })
  @ApiResponse({ status: 200 })
  async dashboard(@Request() req: AuthenticatedRequest) {
    return this.parentsService.dashboard(req.user!.sub, req.user!.familyId);
  }

  @Get('children/:childId/report')
  @ApiOperation({ summary: 'Get a child usage report' })
  @ApiResponse({ status: 200 })
  async report(
    @Param('childId') childId: string,
    @Query('from') from: string | undefined,
    @Query('to') to: string | undefined,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.parentsService.report(childId, req.user!.familyId, from, to);
  }
}