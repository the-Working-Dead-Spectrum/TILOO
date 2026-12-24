import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  CommandRepository,
  Command,
  CreateCommandInput,
  UpdateCommandInput,
  CommandAckRepository,
  CommandAck,
  CreateCommandAckInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaCommandRepository extends BaseRepository implements CommandRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'command');
  }

  async findByDevice(deviceId: string): Promise<Command[]> {
    return this.findMany({ where: { deviceId } });
  }

  async findById(id: string): Promise<Command | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateCommandInput): Promise<Command> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateCommandInput }): Promise<Command> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Command {
    return {
      id: record.id,
      deviceId: record.deviceId,
      type: record.type,
      status: record.status,
      result: record.result,
      expiresAt: record.expiresAt,
      policyVersion: record.policyVersion,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

@Injectable()
export class PrismaCommandAckRepository extends BaseRepository implements CommandAckRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'command_ack');
  }

  async create(data: CreateCommandAckInput): Promise<CommandAck> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async findByCommandAndDevice(commandId: string, deviceId: string): Promise<CommandAck | null> {
    const records = await this.findMany({ where: { commandId, deviceId }, take: 1 });
    if (!records || records.length === 0) return null;
    return this.mapToDomain(records[0]);
  }

  private mapToDomain(record: any): CommandAck {
    return {
      id: record.id,
      commandId: record.commandId,
      deviceId: record.deviceId,
      acknowledgedAt: record.acknowledgedAt,
    };
  }
}
