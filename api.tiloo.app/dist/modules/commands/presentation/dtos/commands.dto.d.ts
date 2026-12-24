export declare class CommandDto {
    id: string;
    deviceId: string;
    type: string;
    status: string;
    result?: string;
    expiresAt: Date;
    policyVersion?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateCommandDto {
    deviceId: string;
    type: string;
    expiresAt?: Date;
    policyVersion?: string;
}
export declare class UpdateCommandDto {
    type?: string;
    status?: string;
    result?: string;
    expiresAt?: Date;
    policyVersion?: string;
}
export declare class CommandAckDto {
    id: string;
    commandId: string;
    deviceId: string;
    acknowledgedAt: Date;
}
export declare class CreateCommandAckDto {
    commandId: string;
    deviceId: string;
}
