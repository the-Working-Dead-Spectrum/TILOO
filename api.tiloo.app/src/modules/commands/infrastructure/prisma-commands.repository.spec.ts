import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaCommandRepository, PrismaCommandAckRepository } from './prisma-commands.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaCommand = {
  findMany: vi.fn(),
  findUnique: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaCommandAck = {
  findMany: vi.fn(),
  create: vi.fn(),
};

const mockPrismaDevice = {
  findUnique: vi.fn(),
};

const mockPrismaService = {
  command: mockPrismaCommand,
  commandAck: mockPrismaCommandAck,
  device: mockPrismaDevice,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaCommandRepository', () => {
  let repository: PrismaCommandRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaCommandRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaCommandRepository>(PrismaCommandRepository);
  });

  describe('findByDevice', () => {
    it('should return commands for a device', async () => {
      const records = [
        { id: 'cmd-1', deviceId: 'device-1', type: 'LOCK', status: 'PENDING', result: null, expiresAt: new Date(), policyVersion: null, createdAt: new Date(), updatedAt: new Date() },
        { id: 'cmd-2', deviceId: 'device-1', type: 'UNLOCK', status: 'APPLIED', result: 'ok', expiresAt: new Date(), policyVersion: 'v1', createdAt: new Date(), updatedAt: new Date() },
      ];
      mockPrismaCommand.findMany.mockResolvedValue(records);

      const result = await repository.findByDevice('device-1');

      expect(mockPrismaCommand.findMany).toHaveBeenCalledWith({ where: { deviceId: 'device-1' } });
      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('LOCK');
      expect(result[1].result).toBe('ok');
    });

    it('should return an empty array when no commands', async () => {
      mockPrismaCommand.findMany.mockResolvedValue([]);

      const result = await repository.findByDevice('device-empty');

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should return a command when found', async () => {
      const record = { id: 'cmd-1', deviceId: 'device-1', type: 'LOCK', status: 'PENDING', result: null, expiresAt: new Date(), policyVersion: null, createdAt: new Date(), updatedAt: new Date() };
      mockPrismaCommand.findUnique.mockResolvedValue(record);

      const result = await repository.findById('cmd-1');

      expect(mockPrismaCommand.findUnique).toHaveBeenCalledWith({ where: { id: 'cmd-1' } });
      expect(result?.id).toBe('cmd-1');
      expect(result?.type).toBe('LOCK');
    });

    it('should return null when not found', async () => {
      mockPrismaCommand.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a command', async () => {
      const input = { deviceId: 'device-1', type: 'GRANT_TIME', expiresAt: new Date('2026-01-02'), policyVersion: 'v1' };
      const created = { id: 'cmd-new', deviceId: 'device-1', type: 'GRANT_TIME', status: 'PENDING', result: null, expiresAt: new Date('2026-01-02'), policyVersion: 'v1', createdAt: new Date('2026-01-01'), updatedAt: new Date('2026-01-01') };
      mockPrismaDevice.findUnique.mockResolvedValue({ id: 'device-1', familyId: 'fam-1' });
      mockPrismaCommand.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaCommand.create).toHaveBeenCalledWith({
        data: {
          deviceId: 'device-1',
          type: 'GRANT_TIME',
          status: 'PENDING',
          expiresAt: new Date('2026-01-02'),
          policyVersion: 'v1',
        },
      });
      expect(result.id).toBe('cmd-new');
      expect(result.status).toBe('PENDING');
    });
  });

  describe('update', () => {
    it('should update and return a command', async () => {
      const updated = { id: 'cmd-1', deviceId: 'device-1', type: 'LOCK', status: 'APPLIED', result: 'ok', expiresAt: new Date(), policyVersion: null, createdAt: new Date(), updatedAt: new Date('2026-01-03') };
      mockPrismaCommand.update.mockResolvedValue(updated);

      const result = await repository.update({
        where: { id: 'cmd-1' },
        data: { status: 'APPLIED', result: 'ok' },
      });

      expect(mockPrismaCommand.update).toHaveBeenCalledWith({
        where: { id: 'cmd-1' },
        data: { type: undefined, status: 'APPLIED', result: 'ok', expiresAt: undefined, policyVersion: undefined },
      });
      expect(result.status).toBe('APPLIED');
      expect(result.result).toBe('ok');
    });
  });
});

describe('PrismaCommandAckRepository', () => {
  let repository: PrismaCommandAckRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaCommandAckRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaCommandAckRepository>(PrismaCommandAckRepository);
  });

  describe('create', () => {
    it('should create and return a command ack', async () => {
      const input = { commandId: 'cmd-1', deviceId: 'device-1' };
      const created = { id: 'ack-1', commandId: 'cmd-1', deviceId: 'device-1', acknowledgedAt: new Date() };
      mockPrismaCommandAck.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaCommandAck.create).toHaveBeenCalledWith({
        data: { commandId: 'cmd-1', deviceId: 'device-1' },
      });
      expect(result.id).toBe('ack-1');
      expect(result.commandId).toBe('cmd-1');
      expect(result.deviceId).toBe('device-1');
    });
  });

  describe('findByCommandAndDevice', () => {
    it('should return an ack when found', async () => {
      const record = { id: 'ack-1', commandId: 'cmd-1', deviceId: 'device-1', acknowledgedAt: new Date() };
      mockPrismaCommandAck.findMany.mockResolvedValue([record]);

      const result = await repository.findByCommandAndDevice('cmd-1', 'device-1');

      expect(mockPrismaCommandAck.findMany).toHaveBeenCalledWith({
        where: { commandId: 'cmd-1', deviceId: 'device-1' },
        take: 1,
      });
      expect(result?.id).toBe('ack-1');
    });

    it('should return null when no ack found', async () => {
      mockPrismaCommandAck.findMany.mockResolvedValue([]);

      const result = await repository.findByCommandAndDevice('cmd-unknown', 'device-unknown');

      expect(result).toBeNull();
    });
  });
});
