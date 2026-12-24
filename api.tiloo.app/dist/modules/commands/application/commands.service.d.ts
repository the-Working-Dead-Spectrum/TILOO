import type { CommandRepository, Command, CreateCommandInput, UpdateCommandInput } from '../domain/interfaces.js';
import type { CommandAckRepository, CommandAck } from '../domain/interfaces.js';
export type CommandType = 'LOCK' | 'UNLOCK' | 'GRANT_TIME' | 'POLICY_UPDATE';
export type CommandStatus = 'PENDING' | 'DELIVERED' | 'APPLIED' | 'FAILED' | 'EXPIRED' | 'CANCELLED';
export declare class CommandsService {
    private readonly commandRepository;
    private readonly commandAckRepository;
    constructor(commandRepository: CommandRepository, commandAckRepository: CommandAckRepository);
    listByDevice(deviceId: string): Promise<Command[]>;
    getById(id: string): Promise<Command>;
    create(data: CreateCommandInput): Promise<Command>;
    update(id: string, data: UpdateCommandInput): Promise<Command>;
    acknowledge(commandId: string, deviceId: string): Promise<CommandAck>;
}
