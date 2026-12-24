import { EducationService } from '../application/education.service.js';
import { ContentDto, ContentFilterDto, CreateContentDto, UpdateContentDto, ContentProgressDto, CreateContentProgressDto, UpdateContentProgressDto } from './dtos/education.dto.js';
export declare class EducationController {
    private readonly educationService;
    constructor(educationService: EducationService);
    listContent(filter: ContentFilterDto): Promise<ContentDto[]>;
    getContent(contentId: string): Promise<ContentDto>;
    createContent(dto: CreateContentDto): Promise<ContentDto>;
    updateContent(contentId: string, dto: UpdateContentDto): Promise<ContentDto>;
    deleteContent(contentId: string): Promise<void>;
    getProgress(contentId: string, childId: string): Promise<ContentProgressDto>;
    createProgress(dto: CreateContentProgressDto): Promise<ContentProgressDto>;
    updateProgress(progressId: string, dto: UpdateContentProgressDto): Promise<ContentProgressDto>;
    private toDto;
    private toProgressDto;
}
