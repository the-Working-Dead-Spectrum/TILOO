export interface ContentRepository {
    findAll(filters: ContentFilter): Promise<Content[]>;
    findById(id: string): Promise<Content | null>;
    create(data: CreateContentInput): Promise<Content>;
    update(id: string, data: UpdateContentInput): Promise<Content>;
    delete(id: string): Promise<void>;
}
export interface Content {
    id: string;
    title: string;
    description?: string;
    category: string;
    ageBand: string;
    language: string;
    url: string;
    rightsProof?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface ContentFilter {
    ageBand?: string;
    category?: string;
    lang?: string;
}
export interface CreateContentInput {
    title: string;
    description?: string;
    category: string;
    ageBand: string;
    language: string;
    url: string;
    rightsProof?: string;
}
export interface UpdateContentInput {
    title?: string;
    description?: string;
    category?: string;
    ageBand?: string;
    language?: string;
    url?: string;
    rightsProof?: string;
    isActive?: boolean;
}
export interface ContentProgressRepository {
    findByChildAndContent(childId: string, contentId: string): Promise<ContentProgress | null>;
    create(data: CreateContentProgressInput): Promise<ContentProgress>;
    update(id: string, data: UpdateContentProgressInput): Promise<ContentProgress>;
}
export interface ContentProgress {
    id: string;
    childId: string;
    contentId: string;
    progress: number;
    completedAt?: Date;
    createdAt: Date;
}
export interface CreateContentProgressInput {
    childId: string;
    contentId: string;
    progress: number;
}
export interface UpdateContentProgressInput {
    progress: number;
    completedAt?: Date;
}
