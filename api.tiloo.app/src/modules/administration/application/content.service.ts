import { Injectable, Inject } from '@nestjs/common';
import type {
  ContentRepository,
  ContentItem,
  ContentFilter,
  CreateContentInput,
  UpdateContentInput,
} from '../domain/interfaces.js';
import {
  AdminNotFoundException,
  ContentRightsMissingException,
} from '../domain/exceptions.js';

@Injectable()
export class ContentService {
  constructor(
    @Inject('ContentRepository')
    private readonly contentRepository: ContentRepository,
  ) {}

  async listContent(filters: ContentFilter): Promise<ContentItem[]> {
    return this.contentRepository.findAll(filters);
  }

  async getContent(id: string): Promise<ContentItem> {
    const content = await this.contentRepository.findById(id);
    if (!content) {
      throw new AdminNotFoundException('Contenu', id);
    }
    return content;
  }

  async createContent(data: CreateContentInput): Promise<ContentItem> {
    return this.contentRepository.create(data);
  }

  async updateContent(id: string, data: UpdateContentInput): Promise<ContentItem> {
    const existing = await this.contentRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Contenu', id);
    }
    return this.contentRepository.update(id, data);
  }

  async deleteContent(id: string): Promise<void> {
    const existing = await this.contentRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Contenu', id);
    }
    await this.contentRepository.delete(id);
  }

  async publishContent(id: string, userId: string): Promise<ContentItem> {
    const content = await this.contentRepository.findById(id);
    if (!content) {
      throw new AdminNotFoundException('Contenu', id);
    }
    if (!content.rightsProof) {
      throw new ContentRightsMissingException();
    }
    return this.contentRepository.publish(id, userId);
  }

  async withdrawContent(id: string, userId: string): Promise<ContentItem> {
    const content = await this.contentRepository.findById(id);
    if (!content) {
      throw new AdminNotFoundException('Contenu', id);
    }
    return this.contentRepository.withdraw(id, userId);
  }
}
