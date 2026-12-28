import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  ContentRepository,
  Content,
  ContentFilter,
  CreateContentInput,
  UpdateContentInput,
  ContentProgressRepository,
  ContentProgress,
  CreateContentProgressInput,
  UpdateContentProgressInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaContentRepository implements ContentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: ContentFilter): Promise<Content[]> {
    const where: Record<string, any> = { isActive: true };
    if (filters.ageBand) where.ageBand = filters.ageBand;
    if (filters.category) where.category = filters.category;
    if (filters.lang) where.language = filters.lang;

    const records = await this.prisma.content.findMany({ where });
    return records.map((record) => this.mapToDomain(record));
  }

  async findById(id: string): Promise<Content | null> {
    const record = await this.prisma.content.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateContentInput): Promise<Content> {
    const record = await this.prisma.content.create({
      data: {
        title: data.title,
        description: data.description ?? null,
        category: data.category,
        ageBand: data.ageBand,
        language: data.language,
        url: data.url,
        rightsProof: data.rightsProof ?? null,
      },
    });
    return this.mapToDomain(record);
  }

  async update(id: string, data: UpdateContentInput): Promise<Content> {
    const record = await this.prisma.content.update({
      where: { id },
      data: {
        title: data.title ?? undefined,
        description: data.description ?? undefined,
        category: data.category ?? undefined,
        ageBand: data.ageBand ?? undefined,
        language: data.language ?? undefined,
        url: data.url ?? undefined,
        rightsProof: data.rightsProof ?? undefined,
        isActive: data.isActive ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.content.delete({ where: { id } });
  }

  private mapToDomain(record: any): Content {
    return {
      id: record.id,
      title: record.title,
      description: record.description ?? undefined,
      category: record.category,
      ageBand: record.ageBand,
      language: record.language,
      url: record.url,
      rightsProof: record.rightsProof ?? undefined,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

@Injectable()
export class PrismaContentProgressRepository implements ContentProgressRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByChildAndContent(
    childId: string,
    contentId: string
  ): Promise<ContentProgress | null> {
    const record = await this.prisma.contentProgress.findFirst({
      where: { childId, contentId },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateContentProgressInput): Promise<ContentProgress> {
    const record = await this.prisma.contentProgress.create({
      data: {
        childId: data.childId,
        contentId: data.contentId,
        progress: data.progress,
      },
    });
    return this.mapToDomain(record);
  }

  async update(id: string, data: UpdateContentProgressInput): Promise<ContentProgress> {
    const record = await this.prisma.contentProgress.update({
      where: { id },
      data: {
        progress: data.progress,
        completedAt: data.completedAt ?? null,
      },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): ContentProgress {
    return {
      id: record.id,
      childId: record.childId,
      contentId: record.contentId,
      progress: record.progress,
      completedAt: record.completedAt ?? undefined,
      createdAt: record.createdAt,
    };
  }
}
