import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ContentService } from '../application/content.service.js';
import {
  ContentItemDto,
  ContentFilterDto,
  CreateContentDto,
  UpdateContentDto,
  PublishContentDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - contenus \u00e9ducatifs')
@Controller('api/v1/admin/education')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des contenus \u00e9ducatifs' })
  @ApiResponse({ status: 200, type: [ContentItemDto] })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_READ)
  async list(
    @Query(new ValidationPipe()) filter: ContentFilterDto,
  ): Promise<ContentItemDto[]> {
    return this.contentService.listContent({
      status: filter.status,
      ageBand: filter.ageBand,
      category: filter.category,
      language: filter.language,
    });
  }

  @Get(':contentId')
  @ApiOperation({ summary: 'D\u00e9tail d\u2019un contenu' })
  @ApiResponse({ status: 200, type: ContentItemDto })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_READ)
  async get(@Param('contentId') contentId: string): Promise<ContentItemDto> {
    return this.contentService.getContent(contentId);
  }

  @Post()
  @ApiOperation({ summary: 'Crer un contenu (brouillon)' })
  @ApiResponse({ status: 201, type: ContentItemDto })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_CREATE)
  async create(
    @Body(new ValidationPipe()) dto: CreateContentDto,
    @Request() _req: AuthenticatedRequest,
  ): Promise<ContentItemDto> {
    return this.contentService.createContent({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      ageBand: dto.ageBand,
      language: dto.language,
      url: dto.url,
      rightsProof: dto.rightsProof,
    });
  }

  @Patch(':contentId')
  @ApiOperation({ summary: 'Modifier un contenu' })
  @ApiResponse({ status: 200, type: ContentItemDto })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_UPDATE)
  async update(
    @Param('contentId') contentId: string,
    @Body(new ValidationPipe()) dto: UpdateContentDto,
  ): Promise<ContentItemDto> {
    return this.contentService.updateContent(contentId, {
      title: dto.title,
      description: dto.description,
      category: dto.category,
      ageBand: dto.ageBand,
      language: dto.language,
      url: dto.url,
      rightsProof: dto.rightsProof,
      status: dto.status,
    });
  }

  @Delete(':contentId')
  @ApiOperation({ summary: 'Supprimer un contenu' })
  @ApiResponse({ status: 200, description: 'Contenu supprim\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_UPDATE)
  async delete(@Param('contentId') contentId: string): Promise<void> {
    await this.contentService.deleteContent(contentId);
  }

  @Post(':contentId/publish')
  @ApiOperation({ summary: 'Publier un contenu (preuve de droits requise)' })
  @ApiResponse({ status: 200, type: ContentItemDto })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_PUBLISH)
  async publish(
    @Param('contentId') contentId: string,
    @Body(new ValidationPipe()) dto: PublishContentDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<ContentItemDto> {
    return this.contentService.publishContent(contentId, req.user!.sub);
  }

  @Post(':contentId/withdraw')
  @ApiOperation({ summary: 'Retirer un contenu (urgent)' })
  @ApiResponse({ status: 200, type: ContentItemDto })
  @RequirePermission(ADMIN_PERMISSIONS.CONTENT_WITHDRAW)
  async withdraw(
    @Param('contentId') contentId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<ContentItemDto> {
    return this.contentService.withdrawContent(contentId, req.user!.sub);
  }
}
