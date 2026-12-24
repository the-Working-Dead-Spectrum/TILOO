export declare class ChildDto {
    id: string;
    pseudonym: string;
    avatar?: string;
    ageBand: string;
    language: string;
    profileCode?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateChildDto {
    pseudonym: string;
    avatar?: string;
    ageBand: string;
    language?: string;
}
export declare class UpdateChildDto {
    pseudonym?: string;
    avatar?: string;
    ageBand?: string;
    language?: string;
    isActive?: boolean;
}
