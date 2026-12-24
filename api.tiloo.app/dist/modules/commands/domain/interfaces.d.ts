export interface CommandRepository {
    findByDevice(deviceId: string): Promise<Command[]>;
    findById(id: string): Promise<Command | null>;
    create(data: CreateCommandInput): Promise<Command>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateCommandInput;
    }): Promise<Command>;
}
export interface Command {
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
export interface CreateCommandInput {
    deviceId: string;
    type: string;
    expiresAt?: Date;
    policyVersion?: string;
}
export interface UpdateCommandInput {
    type?: string;
    status?: string;
    result?: string;
    expiresAt?: Date;
    policyVersion?: string;
}
export interface CommandAckRepository {
    create(data: CreateCommandAckInput): Promise<CommandAck>;
    findByCommandAndDevice(commandId: string, deviceId: string): Promise<CommandAck | null>;
}
export interface CommandAck {
    id: string;
    commandId: string;
    deviceId: string;
    acknowledgedAt: Date;
}
export interface CreateCommandAckInput {
    commandId: string;
    deviceId: string;
}
