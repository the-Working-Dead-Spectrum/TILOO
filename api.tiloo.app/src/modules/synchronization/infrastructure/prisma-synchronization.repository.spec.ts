import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaSyncEventRepository, PrismaOutboxRepository } from './prisma-synchronization.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaSyncEvent = {
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaOutbox = {
  findMany: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
};

const mockPrismaService = {
  syncEvent: mockPrismaSyncEvent,
  outbox: mockPrismaOutbox,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaSyncEventRepository', () => {
  let repository: PrismaSyncEventRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaSyncEventRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaSyncEventRepository>(PrismaSyncEventRepository);
  });

  describe('findByDevice', () => {
    it('should return sync events for a device', async () => {
      const records = [
        { id: 'event-1', deviceId: 'device-1', type: 'SCREEN_TIME', occurredAt: new Date(), schemaVersion: '1', payload: { key: 'value' }, processedAt: null, createdAt: new Date() },
        { id: 'event-2', deviceId: 'device-1', type: 'LOCATION', occurredAt: new Date(), schemaVersion: '1', payload: null, processedAt: new Date(), createdAt: new Date() },
      ];
      mockPrismaSyncEvent.findMany.mockResolvedValue(records);

      const result = await repository.findByDevice('device-1');

      expect(mockPrismaSyncEvent.findMany).toHaveBeenCalledWith({ where: { deviceId: 'device-1' } });
      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('SCREEN_TIME');
      expect(result[1].processedAt).toBeInstanceOf(Date);
    });

    it('should return an empty array when no events', async () => {
      mockPrismaSyncEvent.findMany.mockResolvedValue([]);

      const result = await repository.findByDevice('device-empty');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a sync event', async () => {
      const input = { deviceId: 'device-1', type: 'SCREEN_TIME', occurredAt: new Date('2026-01-01'), schemaVersion: '2', payload: { action: 'LOCK' } };
      const created = { id: 'event-new', deviceId: 'device-1', type: 'SCREEN_TIME', occurredAt: new Date('2026-01-01'), schemaVersion: '2', payload: { action: 'LOCK' }, processedAt: null, createdAt: new Date('2026-01-01') };
      mockPrismaSyncEvent.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaSyncEvent.create).toHaveBeenCalledWith({
        data: { deviceId: 'device-1', type: 'SCREEN_TIME', occurredAt: new Date('2026-01-01'), schemaVersion: '2', payload: { action: 'LOCK' } },
      });
      expect(result.id).toBe('event-new');
      expect(result.type).toBe('SCREEN_TIME');
    });
  });

  describe('markProcessed', () => {
    it('should mark an event as processed', async () => {
      mockPrismaSyncEvent.update.mockResolvedValue({});

      await repository.markProcessed('event-1');

      expect(mockPrismaSyncEvent.update).toHaveBeenCalledWith({
        where: { id: 'event-1' },
        data: { processedAt: expect.any(Date) },
      });
    });
  });

  describe('findUnprocessed', () => {
    it('should return unprocessed events', async () => {
      const records = [
        { id: 'event-1', deviceId: 'device-1', type: 'SCREEN_TIME', occurredAt: new Date(), schemaVersion: '1', payload: null, processedAt: null, createdAt: new Date() },
      ];
      mockPrismaSyncEvent.findMany.mockResolvedValue(records);

      const result = await repository.findUnprocessed();

      expect(mockPrismaSyncEvent.findMany).toHaveBeenCalledWith({ where: { processedAt: null } });
      expect(result).toHaveLength(1);
    });

    it('should return an empty array when all processed', async () => {
      mockPrismaSyncEvent.findMany.mockResolvedValue([]);

      const result = await repository.findUnprocessed();

      expect(result).toEqual([]);
    });
  });
});

describe('PrismaOutboxRepository', () => {
  let repository: PrismaOutboxRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaOutboxRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaOutboxRepository>(PrismaOutboxRepository);
  });

  describe('findUnpublished', () => {
    it('should return unpublished outbox entries', async () => {
      const records = [
        { id: 'outbox-1', aggregateType: 'Device', aggregateId: 'device-1', type: 'COMMAND_SENT', payload: { command: 'LOCK' }, published: false, publishedAt: null, createdAt: new Date() },
      ];
      mockPrismaOutbox.findMany.mockResolvedValue(records);

      const result = await repository.findUnpublished();

      expect(mockPrismaOutbox.findMany).toHaveBeenCalledWith({ where: { published: false } });
      expect(result).toHaveLength(1);
      expect(result[0].published).toBe(false);
    });

    it('should return an empty array when all published', async () => {
      mockPrismaOutbox.findMany.mockResolvedValue([]);

      const result = await repository.findUnpublished();

      expect(result).toEqual([]);
    });
  });

  describe('markPublished', () => {
    it('should mark an outbox entry as published', async () => {
      mockPrismaOutbox.update.mockResolvedValue({});

      await repository.markPublished('outbox-1');

      expect(mockPrismaOutbox.update).toHaveBeenCalledWith({
        where: { id: 'outbox-1' },
        data: { published: true, publishedAt: expect.any(Date) },
      });
    });
  });

  describe('create', () => {
    it('should create and return an outbox entry', async () => {
      const input = { aggregateType: 'Device', aggregateId: 'device-1', type: 'COMMAND_SENT', payload: { command: 'UNLOCK' } };
      const created = { id: 'outbox-new', aggregateType: 'Device', aggregateId: 'device-1', type: 'COMMAND_SENT', payload: { command: 'UNLOCK' }, published: false, publishedAt: null, createdAt: new Date() };
      mockPrismaOutbox.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaOutbox.create).toHaveBeenCalledWith({
        data: { aggregateType: 'Device', aggregateId: 'device-1', type: 'COMMAND_SENT', payload: { command: 'UNLOCK' } },
      });
      expect(result.id).toBe('outbox-new');
      expect(result.aggregateType).toBe('Device');
    });
  });
});
