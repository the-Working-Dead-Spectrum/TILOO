import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ChildService } from '../application/child.service.js';
import {
  ChildDto,
  CreateChildDto,
  UpdateChildDto,
} from './dtos/child.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('children')
@Controller('api/v1/children')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class ChildrenController {
  constructor(private readonly childService: ChildService) {}

  @Get()
  @ApiOperation({ summary: 'List children' })
  @ApiResponse({ status: 200, type: [ChildDto] })
  async list(@Request() req: AuthenticatedRequest): Promise<ChildDto[]> {
    const children = await this.childService.listByFamily(req.user!.familyId);
    return children.map((c) => this.toDto(c));
  }

  @Post()
  @ApiOperation({ summary: 'Create child profile' })
  @ApiResponse({ status: 201, type: ChildDto })
  async create(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreateChildDto,
  ): Promise<ChildDto> {
    const child = await this.childService.create({
      familyId: req.user!.familyId,
      pseudonym: dto.pseudonym,
      avatar: dto.avatar,
      ageBand: dto.ageBand,
      language: dto.language ?? 'fr',
      dailyLimitMinutes: dto.dailyLimitMinutes,
    });
    return this.toDto(child);
  }

  @Get(':childId')
  @ApiOperation({ summary: 'Get child by ID' })
  @ApiResponse({ status: 200, type: ChildDto })
  async getById(@Param('childId') childId: string, @Request() req: AuthenticatedRequest): Promise<ChildDto> {
    const child = await this.childService.getById(childId, req.user!.familyId);
    return this.toDto(child);
  }

  @Patch(':childId')
  @ApiOperation({ summary: 'Update child' })
  @ApiResponse({ status: 200, type: ChildDto })
  async update(
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: UpdateChildDto,
  ): Promise<ChildDto> {
    const child = await this.childService.update(childId, {
      pseudonym: dto.pseudonym,
      avatar: dto.avatar,
      ageBand: dto.ageBand,
      language: dto.language,
      dailyLimitMinutes: dto.dailyLimitMinutes,
      isActive: dto.isActive,
    }, req.user!.familyId);
    return this.toDto(child);
  }

  @Delete(':childId')
  @ApiOperation({ summary: 'Delete child profile' })
  @ApiResponse({ status: 200, description: 'Deleted' })
  async remove(@Param('childId') childId: string, @Request() req: AuthenticatedRequest): Promise<void> {
    await this.childService.remove(childId, req.user!.familyId);
  }

  private toDto(child: any): ChildDto {
    return {
      id: child.id,
      pseudonym: child.pseudonym,
      avatar: child.avatar,
      ageBand: child.ageBand,
      language: child.language,
      profileCode: child.profileCode,
      dailyLimitMinutes: child.dailyLimitMinutes,
      isActive: child.isActive,
      createdAt: child.createdAt,
      updatedAt: child.updatedAt,
    };
  }
}
