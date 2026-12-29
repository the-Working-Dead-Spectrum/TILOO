import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PolicyService } from '../application/policy.service.js';
import { PolicyDto, UpdatePolicyDto } from './dtos/policy.dto.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('policies')
@Controller('api/v1/children/:childId/policy')
@UseGuards(FirebaseAuthGuard)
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

  @Put()
  @ApiOperation({ summary: 'Update policy with optimistic locking' })
  @ApiResponse({ status: 200, type: PolicyDto })
  @ApiResponse({ status: 409, description: 'Version conflict' })
  async update(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
    @Body() body: { version: number } & UpdatePolicyDto,
  ): Promise<PolicyDto> {
    const current = await this.policyService.getCurrentByChild(childId, req.user!.familyId);
    if (body.version !== current.version) {
      throw new Error('Version mismatch');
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
