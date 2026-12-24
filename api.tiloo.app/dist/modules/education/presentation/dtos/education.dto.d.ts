export declare class ContentDto {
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
export declare class ContentFilterDto {
    ageBand?: string;
    category?: string;
    lang?: string;
}
export declare class CreateContentDto {
    title: string;
    description?: string;
    category: string;
    ageBand: string;
    language: string;
    url: string;
    rightsProof?: string;
}
export declare class UpdateContentDto {
    title?: string;
    description?: string;
    category?: string;
    ageBand?: string;
    language?: string;
    url?: string;
    rightsProof?: string;
    isActive?: boolean;
}
export declare class ContentProgressDto {
    id: string;
    childId: string;
    contentId: string;
    progress: number;
    completedAt?: Date;
    createdAt: Date;
}
export declare class CreateContentProgressDto {
    childId: string;
    contentId: string;
    progress: number;
}
export declare class UpdateContentProgressDto {
    progress: number;
    completedAt?: Date;
}
