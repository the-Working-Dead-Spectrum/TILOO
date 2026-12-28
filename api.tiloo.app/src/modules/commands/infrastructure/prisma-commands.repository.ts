import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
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
export class PrismaCommandRepository implements CommandRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByDevice(deviceId: string): Promise<Command[]> {
    const records = await this.prisma.command.findMany({ where: { deviceId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async findById(id: string): Promise<Command | null> {
    const record = await this.prisma.command.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateCommandInput): Promise<Command> {
    const record = await this.prisma.command.create({
      data: {
        deviceId: data.deviceId,
        type: data.type,
        status: 'PENDING',
        expiresAt: data.expiresAt ?? new Date(),
        policyVersion: data.policyVersion ?? null,
      },
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateCommandInput }): Promise<Command> {
    const record = await this.prisma.command.update({
      where: { id: args.where.id },
      data: {
        type: args.data.type ?? undefined,
        status: args.data.status ?? undefined,
        result: args.data.result ?? undefined,
        expiresAt: args.data.expiresAt ?? undefined,
        policyVersion: args.data.policyVersion ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Command {
    return {
      id: record.id,
      deviceId: record.deviceId,
      type: record.type,
      status: record.status,
      result: record.result ?? undefined,
      expiresAt: record.expiresAt,
      policyVersion: record.policyVersion ?? undefined,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

@Injectable()
export class PrismaCommandAckRepository implements CommandAckRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCommandAckInput): Promise<CommandAck> {
    const record = await this.prisma.commandAck.create({
      data: {
        commandId: data.commandId,
        deviceId: data.deviceId,
      },
    });
    return this.mapToDomain(record);
  }

  async findByCommandAndDevice(commandId: string, deviceId: string): Promise<CommandAck | null> {
    const records = await this.prisma.commandAck.findMany({
      where: { commandId, deviceId },
      take: 1,
    });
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
