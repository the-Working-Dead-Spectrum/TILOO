import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { CommandRepository, Command, CreateCommandInput, UpdateCommandInput, CommandAckRepository, CommandAck, CreateCommandAckInput } from '../domain/interfaces.js';
export declare class PrismaCommandRepository extends BaseRepository implements CommandRepository {
    constructor();
    findByDevice(deviceId: string): Promise<Command[]>;
    findById(id: string): Promise<Command | null>;
    create(data: CreateCommandInput): Promise<Command>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateCommandInput;
    }): Promise<Command>;
    private mapToDomain;
}
export declare class PrismaCommandAckRepository extends BaseRepository implements CommandAckRepository {
    constructor();
    create(data: CreateCommandAckInput): Promise<CommandAck>;
    findByCommandAndDevice(commandId: string, deviceId: string): Promise<CommandAck | null>;
    private mapToDomain;
}
