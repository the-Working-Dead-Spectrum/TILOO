import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EducationService } from '../application/education.service.js';
import {
  ContentDto,
  ContentFilterDto,
  CreateContentDto,
  UpdateContentDto,
  ContentProgressDto,
  CreateContentProgressDto,
  UpdateContentProgressDto,
} from './dtos/education.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';

@ApiTags('education')
@Controller('api/v1/education')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class EducationController {
  constructor(private readonly educationService: EducationService) {}

  @Get('contents')
  @ApiOperation({ summary: 'List educational content' })
  @ApiResponse({ status: 200, type: [ContentDto] })
  async listContent(
    @Query() filter: ContentFilterDto,
  ): Promise<ContentDto[]> {
    const contents = await this.educationService.listContent({
      ageBand: filter.ageBand,
      category: filter.category,
      lang: filter.lang,
    });
    return contents.map((c) => this.toDto(c));
  }

  @Get('contents/:contentId')
  @ApiOperation({ summary: 'Get content by ID' })
  @ApiResponse({ status: 200, type: ContentDto })
  async getContent(@Param('contentId') contentId: string): Promise<ContentDto> {
    const content = await this.educationService.getContent(contentId);
    return this.toDto(content);
  }

  @Post('contents')
  @ApiOperation({ summary: 'Create content' })
  @ApiResponse({ status: 201, type: ContentDto })
  async createContent(
    @Body(new ValidationPipe()) dto: CreateContentDto,
  ): Promise<ContentDto> {
    const content = await this.educationService.createContent({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      ageBand: dto.ageBand,
      language: dto.language,
      url: dto.url,
      rightsProof: dto.rightsProof,
    });
    return this.toDto(content);
  }

  @Patch('contents/:contentId')
  @ApiOperation({ summary: 'Update content' })
  @ApiResponse({ status: 200, type: ContentDto })
  async updateContent(
    @Param('contentId') contentId: string,
    @Body(new ValidationPipe()) dto: UpdateContentDto,
  ): Promise<ContentDto> {
    const content = await this.educationService.updateContent(contentId, {
      title: dto.title,
      description: dto.description,
      category: dto.category,
      ageBand: dto.ageBand,
      language: dto.language,
      url: dto.url,
      rightsProof: dto.rightsProof,
      isActive: dto.isActive,
    });
    return this.toDto(content);
  }

  @Delete('contents/:contentId')
  @ApiOperation({ summary: 'Delete content' })
  @ApiResponse({ status: 200, description: 'Deleted' })
  async deleteContent(@Param('contentId') contentId: string): Promise<void> {
    await this.educationService.deleteContent(contentId);
  }

  @Get('contents/:contentId/progress/:childId')
  @ApiOperation({ summary: 'Get content progress for child' })
  @ApiResponse({ status: 200, type: ContentProgressDto })
  async getProgress(
    @Param('contentId') contentId: string,
    @Param('childId') childId: string,
  ): Promise<ContentProgressDto> {
    const progress = await this.educationService.getContentProgress(childId, contentId);
    return this.toProgressDto(progress);
  }

  @Post('progress')
  @ApiOperation({ summary: 'Create content progress' })
  @ApiResponse({ status: 201, type: ContentProgressDto })
  async createProgress(
    @Body(new ValidationPipe()) dto: CreateContentProgressDto,
  ): Promise<ContentProgressDto> {
    const progress = await this.educationService.createContentProgress({
      childId: dto.childId,
      contentId: dto.contentId,
      progress: dto.progress,
    });
    return this.toProgressDto(progress);
  }

  @Patch('progress/:progressId')
  @ApiOperation({ summary: 'Update content progress' })
  @ApiResponse({ status: 200, type: ContentProgressDto })
  async updateProgress(
    @Param('progressId') progressId: string,
    @Body(new ValidationPipe()) dto: UpdateContentProgressDto,
  ): Promise<ContentProgressDto> {
    const progress = await this.educationService.updateContentProgress(progressId, {
      progress: dto.progress,
      completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined,
    });
    return this.toProgressDto(progress);
  }

  private toDto(content: any): ContentDto {
    return {
      id: content.id,
      title: content.title,
      description: content.description,
      category: content.category,
      ageBand: content.ageBand,
      language: content.language,
      url: content.url,
      rightsProof: content.rightsProof,
      isActive: content.isActive,
      createdAt: content.createdAt,
      updatedAt: content.updatedAt,
    };
  }

  private toProgressDto(progress: any): ContentProgressDto {
    return {
      id: progress.id,
      childId: progress.childId,
      contentId: progress.contentId,
      progress: progress.progress,
      completedAt: progress.completedAt,
      createdAt: progress.createdAt,
    };
  }
}
