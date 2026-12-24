import type { ContentRepository, Content, ContentFilter, CreateContentInput, UpdateContentInput } from '../domain/interfaces.js';
import type { ContentProgressRepository, ContentProgress, CreateContentProgressInput, UpdateContentProgressInput } from '../domain/interfaces.js';
export declare class PrismaContentRepository implements ContentRepository {
    private readonly pool;
    constructor();
    findAll(filters: ContentFilter): Promise<Content[]>;
    findById(id: string): Promise<Content | null>;
    create(data: CreateContentInput): Promise<Content>;
    update(id: string, data: UpdateContentInput): Promise<Content>;
    delete(id: string): Promise<void>;
    private mapToDomain;
}
export declare class PrismaContentProgressRepository implements ContentProgressRepository {
    private readonly pool;
    constructor();
    findByChildAndContent(childId: string, contentId: string): Promise<ContentProgress | null>;
    create(data: CreateContentProgressInput): Promise<ContentProgress>;
    update(id: string, data: UpdateContentProgressInput): Promise<ContentProgress>;
    private mapToDomain;
}
