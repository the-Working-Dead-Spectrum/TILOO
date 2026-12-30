import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import type { CommandRepository, Command, CreateCommandInput, UpdateCommandInput } from '../domain/interfaces.js';
import type { CommandAckRepository, CommandAck } from '../domain/interfaces.js';

export type CommandType = 'LOCK' | 'UNLOCK' | 'GRANT_TIME' | 'POLICY_UPDATE';
export type CommandStatus = 'PENDING' | 'DELIVERED' | 'APPLIED' | 'FAILED' | 'EXPIRED' | 'CANCELLED';

@Injectable()
export class CommandsService {
  constructor(
    @Inject('CommandRepository') private readonly commandRepository: CommandRepository,
    @Inject('CommandAckRepository') private readonly commandAckRepository: CommandAckRepository,
  ) {}

  async listByFamily(familyId: string): Promise<Command[]> {
    return this.commandRepository.findByFamily(familyId);
  }

  async listByDevice(deviceId: string, familyId: string): Promise<Command[]> {
    return this.commandRepository.findByDevice(deviceId, familyId);
  }

  async getById(id: string, familyId: string): Promise<Command> {
    const command = await this.commandRepository.findById(id, familyId);
    if (!command) {
      throw new NotFoundException('Command not found');
    }
    return command;
  }

  async create(data: CreateCommandInput & { familyId?: string }): Promise<Command> {
    return this.commandRepository.create(data);
  }

  async update(id: string, data: UpdateCommandInput, familyId: string): Promise<Command> {
    const existing = await this.commandRepository.findById(id, familyId);
    if (!existing) {
      throw new NotFoundException('Command not found');
    }
    return this.commandRepository.update({ where: { id }, data }, familyId);
  }

  async acknowledge(commandId: string, deviceId: string, familyId: string): Promise<CommandAck> {
    // Verify the command belongs to the family through its device
    const command = await this.commandRepository.findById(commandId, familyId);
    if (!command) {
      throw new NotFoundException('Command not found');
    }
    if (command.deviceId !== deviceId) {
      throw new NotFoundException('Command not found');
    }
    const existing = await this.commandAckRepository.findByCommandAndDevice(commandId, deviceId);
    if (existing) {
      throw new ConflictException('Command already acknowledged');
    }
    return this.commandAckRepository.create({ commandId, deviceId });
  }
}
