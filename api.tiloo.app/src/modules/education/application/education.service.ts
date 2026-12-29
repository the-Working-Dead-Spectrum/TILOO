import { Injectable, Inject } from '@nestjs/common';
import type { ContentRepository, Content, ContentFilter, CreateContentInput, UpdateContentInput } from '../domain/interfaces.js';
import type { ContentProgressRepository, ContentProgress, CreateContentProgressInput, UpdateContentProgressInput } from '../domain/interfaces.js';

@Injectable()
export class EducationService {
  constructor(
    @Inject('ContentRepository') private readonly contentRepository: ContentRepository,
    @Inject('ContentProgressRepository') private readonly contentProgressRepository: ContentProgressRepository,
  ) {}

  async listContent(filters: ContentFilter): Promise<Content[]> {
    return this.contentRepository.findAll(filters);
  }

  async getContent(id: string): Promise<Content> {
    const content = await this.contentRepository.findById(id);
    if (!content) {
      throw new Error('Content not found');
    }
    return content;
  }

  async createContent(data: CreateContentInput): Promise<Content> {
    return this.contentRepository.create(data);
  }

  async updateContent(id: string, data: UpdateContentInput): Promise<Content> {
    return this.contentRepository.update(id, data);
  }

  async deleteContent(id: string): Promise<void> {
    await this.contentRepository.delete(id);
  }

  async getContentProgress(childId: string, contentId: string, familyId: string): Promise<ContentProgress> {
    const progress = await this.contentProgressRepository.findByChildAndContent(childId, contentId, familyId);
    if (!progress) {
      throw new Error('Content progress not found');
    }
    return progress;
  }

  async createContentProgress(data: CreateContentProgressInput, familyId: string): Promise<ContentProgress> {
    return this.contentProgressRepository.create(data, familyId);
  }

  async updateContentProgress(id: string, data: UpdateContentProgressInput, familyId: string): Promise<ContentProgress> {
    return this.contentProgressRepository.update(id, data, familyId);
  }
}
