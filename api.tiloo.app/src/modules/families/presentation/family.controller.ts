import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FamilyService } from '../application/family.service.js';
import { FamilyDto, UpdateFamilyDto } from './dtos/family.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('families')
@Controller('api/v1/family')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class FamilyController {
  constructor(private readonly familyService: FamilyService) {}

  @Get()
  @ApiOperation({ summary: 'Get current family' })
  @ApiResponse({ status: 200, type: FamilyDto })
  async getCurrent(@Request() req: AuthenticatedRequest): Promise<FamilyDto> {
    const family = await this.familyService.getCurrent(req.user!.sub);
    return {
      id: family.id,
      name: family.name,
      timezone: family.timezone,
      createdAt: family.createdAt,
      updatedAt: family.updatedAt,
    };
  }

  @Patch()
  @ApiOperation({ summary: 'Update family' })
  @ApiResponse({ status: 200, type: FamilyDto })
  async update(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: UpdateFamilyDto,
  ): Promise<FamilyDto> {
    const family = await this.familyService.getCurrent(req.user!.sub);
    const updated = await this.familyService.update(family.id, dto);
    return {
      id: updated.id,
      name: updated.name,
      timezone: updated.timezone,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }
}
