import type { ContentRepository, Content, ContentFilter, CreateContentInput, UpdateContentInput } from '../domain/interfaces.js';
import type { ContentProgressRepository, ContentProgress, CreateContentProgressInput, UpdateContentProgressInput } from '../domain/interfaces.js';
export declare class EducationService {
    private readonly contentRepository;
    private readonly contentProgressRepository;
    constructor(contentRepository: ContentRepository, contentProgressRepository: ContentProgressRepository);
    listContent(filters: ContentFilter): Promise<Content[]>;
    getContent(id: string): Promise<Content>;
    createContent(data: CreateContentInput): Promise<Content>;
    updateContent(id: string, data: UpdateContentInput): Promise<Content>;
    deleteContent(id: string): Promise<void>;
    getContentProgress(childId: string, contentId: string): Promise<ContentProgress>;
    createContentProgress(data: CreateContentProgressInput): Promise<ContentProgress>;
    updateContentProgress(id: string, data: UpdateContentProgressInput): Promise<ContentProgress>;
}
