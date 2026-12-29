import {
  Controller,
  ConflictException,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PolicyService } from '../application/policy.service.js';
import { PolicyDto, UpdatePolicyRequestDto } from './dtos/policy.dto.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';

@ApiTags('policies')
@Controller('api/v1/children/:childId/policy')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class PoliciesController {
  constructor(private readonly policyService: PolicyService) {}

  @Get()
  @ApiOperation({ summary: 'Get current policy for child' })
  @ApiResponse({ status: 200, type: PolicyDto })
  async getCurrent(@Param('childId') childId: string, @Request() req: AuthenticatedRequest): Promise<PolicyDto> {
    const policy = await this.policyService.getCurrentByChild(childId, req.user!.familyId);
    return this.toDto(policy);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<PolicyDto> {
    const policy = await this.policyService.createPolicy(childId, req.user!.familyId);
    return this.toDto(policy);
  }

  @Put()
  @ApiOperation({ summary: 'Update policy with optimistic locking' })
  @ApiResponse({ status: 200, type: PolicyDto })
  @ApiResponse({ status: 409, description: 'Version conflict' })
  async update(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) body: UpdatePolicyRequestDto,
  ): Promise<PolicyDto> {
    const current = await this.policyService.getLatestByChild(childId, req.user!.familyId);
    if (body.version !== current.version) {
      throw new ConflictException('Policy version conflict - policy was modified by another user');
    }
    if (current.status !== 'DRAFT') {
      throw new ConflictException('Published policies cannot be changed');
    }
    const updated = await this.policyService.updatePolicy(
      current.id,
      current.version,
      { status: body.status },
      req.user!.familyId,
    );
    return this.toDto(updated);
  }

  private toDto(policy: any): PolicyDto {
    return {
      id: policy.id,
      childId: policy.childId,
      familyId: policy.familyId,
      version: policy.version,
      status: policy.status,
      publishedAt: policy.publishedAt,
      createdAt: policy.createdAt,
      updatedAt: policy.updatedAt,
    };
  }
}
