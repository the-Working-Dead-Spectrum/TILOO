import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaActivityRepository } from './prisma-activities.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaActivity = {
  findMany: vi.fn(),
  create: vi.fn(),
};

const mockPrismaService = {
  activity: mockPrismaActivity,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaActivityRepository', () => {
  let repository: PrismaActivityRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaActivityRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaActivityRepository>(PrismaActivityRepository);
  });

  describe('findByChild', () => {
    it('should return activities for a child', async () => {
      const records = [
        { id: 'activity-1', childId: 'child-1', deviceId: 'device-1', type: 'PLAY', occurredAt: new Date(), payload: { game: 'blocks' }, createdAt: new Date() },
        { id: 'activity-2', childId: 'child-1', deviceId: 'device-2', type: 'READ', occurredAt: new Date(), payload: null, createdAt: new Date() },
      ];
      mockPrismaActivity.findMany.mockResolvedValue(records);

      const result = await repository.findByChild('child-1');

      expect(mockPrismaActivity.findMany).toHaveBeenCalledWith({ where: { childId: 'child-1' } });
      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('PLAY');
      expect(result[1].type).toBe('READ');
    });

    it('should return an empty array when no activities', async () => {
      mockPrismaActivity.findMany.mockResolvedValue([]);

      const result = await repository.findByChild('child-empty');

      expect(result).toEqual([]);
    });
  });

  describe('findByDevice', () => {
    it('should return activities for a device', async () => {
      const records = [
        { id: 'activity-1', childId: 'child-1', deviceId: 'device-1', type: 'PLAY', occurredAt: new Date(), payload: { game: 'blocks' }, createdAt: new Date() },
      ];
      mockPrismaActivity.findMany.mockResolvedValue(records);

      const result = await repository.findByDevice('device-1');

      expect(mockPrismaActivity.findMany).toHaveBeenCalledWith({ where: { deviceId: 'device-1' } });
      expect(result).toHaveLength(1);
    });

    it('should return an empty array when no activities', async () => {
      mockPrismaActivity.findMany.mockResolvedValue([]);

      const result = await repository.findByDevice('device-empty');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return an activity', async () => {
      const input = { childId: 'child-1', deviceId: 'device-1', type: 'PLAY', occurredAt: new Date('2026-01-01'), payload: { game: 'blocks' } };
      const created = { id: 'activity-new', childId: 'child-1', deviceId: 'device-1', type: 'PLAY', occurredAt: new Date('2026-01-01'), payload: { game: 'blocks' }, createdAt: new Date('2026-01-01') };
      mockPrismaActivity.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaActivity.create).toHaveBeenCalledWith({
        data: {
          childId: 'child-1',
          deviceId: 'device-1',
          type: 'PLAY',
          occurredAt: new Date('2026-01-01'),
          payload: { game: 'blocks' },
        },
      });
      expect(result.id).toBe('activity-new');
      expect(result.type).toBe('PLAY');
    });

    it('should default occurredAt to now when undefined', async () => {
      const input = { childId: 'child-1', deviceId: 'device-1', type: 'READ', payload: {} };
      const created = { id: 'activity-new', childId: 'child-1', deviceId: 'device-1', type: 'READ', occurredAt: new Date(), payload: {}, createdAt: new Date() };
      mockPrismaActivity.create.mockResolvedValue(created);

      await repository.create(input);

      expect(mockPrismaActivity.create).toHaveBeenCalledWith({
        data: {
          childId: 'child-1',
          deviceId: 'device-1',
          type: 'READ',
          occurredAt: expect.any(Date),
          payload: {},
        },
      });
    });
  });
});
