import { CommandsService } from '../application/commands.service.js';
import { CommandDto, CreateCommandDto, UpdateCommandDto, CommandAckDto, CreateCommandAckDto } from './dtos/commands.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
export declare class CommandsController {
    private readonly commandsService;
    constructor(commandsService: CommandsService);
    list(req: AuthenticatedRequest): Promise<CommandDto[]>;
    getById(commandId: string): Promise<CommandDto>;
    create(dto: CreateCommandDto): Promise<CommandDto>;
    update(commandId: string, dto: UpdateCommandDto): Promise<CommandDto>;
    acknowledge(commandId: string, dto: CreateCommandAckDto): Promise<CommandAckDto>;
    private toDto;
    private toAckDto;
}
