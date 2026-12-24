export declare class ActivityDto {
    id: string;
    childId: string;
    deviceId: string;
    type: string;
    occurredAt: Date;
    payload: any;
    createdAt: Date;
}
export declare class CreateActivityDto {
    childId: string;
    deviceId: string;
    type: string;
    occurredAt?: Date;
    payload: any;
}
