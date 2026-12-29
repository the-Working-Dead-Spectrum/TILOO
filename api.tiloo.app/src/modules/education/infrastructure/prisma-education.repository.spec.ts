import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import {
  PrismaContentRepository,
  PrismaContentProgressRepository,
} from './prisma-education.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaContent = {
  findMany: vi.fn(),
  findUnique: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const mockPrismaContentProgress = {
  findFirst: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
  findUniqueOrThrow: vi.fn(),
};

const mockPrismaChild = { findFirst: vi.fn() };

const mockPrismaService = {
  content: mockPrismaContent,
  contentProgress: mockPrismaContentProgress,
  child: mockPrismaChild,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaContentRepository', () => {
  let repository: PrismaContentRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaChild.findFirst.mockResolvedValue({ id: 'child-1' });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaContentRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaContentRepository>(PrismaContentRepository);
  });

  describe('findAll', () => {
    it('should return active contents with filters', async () => {
      const records = [
        { id: 'c-1', title: 'T1', description: null, category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x', rightsProof: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      ];
      mockPrismaContent.findMany.mockResolvedValue(records);

      const result = await repository.findAll({ ageBand: '6-9', category: 'MATH', lang: 'fr' });

      expect(mockPrismaContent.findMany).toHaveBeenCalledWith({
        where: { isActive: true, ageBand: '6-9', category: 'MATH', language: 'fr' },
      });
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('T1');
      expect(result[0].description).toBeUndefined();
    });

    it('should return active contents without filters', async () => {
      mockPrismaContent.findMany.mockResolvedValue([]);

      const result = await repository.findAll({});

      expect(mockPrismaContent.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
      });
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should return content when found', async () => {
      const record = { id: 'c-1', title: 'T1', description: null, category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x', rightsProof: null, isActive: true, createdAt: new Date(), updatedAt: new Date() };
      mockPrismaContent.findUnique.mockResolvedValue(record);

      const result = await repository.findById('c-1');

      expect(mockPrismaContent.findUnique).toHaveBeenCalledWith({ where: { id: 'c-1' } });
      expect(result?.id).toBe('c-1');
    });

    it('should return null when not found', async () => {
      mockPrismaContent.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return content', async () => {
      const input = { title: 'T', description: 'D', category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x', rightsProof: 'RP' };
      const created = { id: 'c-new', title: 'T', description: 'D', category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x', rightsProof: 'RP', isActive: true, createdAt: new Date(), updatedAt: new Date() };
      mockPrismaContent.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaContent.create).toHaveBeenCalledWith({
        data: {
          title: 'T',
          description: 'D',
          category: 'MATH',
          ageBand: '6-9',
          language: 'fr',
          url: 'http://x',
          rightsProof: 'RP',
        },
      });
      expect(result.id).toBe('c-new');
    });

    it('should default optional description and rightsProof to null when undefined', async () => {
      const input = { title: 'T', category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x' };
      const created = { id: 'c-new', title: 'T', description: null, category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x', rightsProof: null, isActive: true, createdAt: new Date(), updatedAt: new Date() };
      mockPrismaContent.create.mockResolvedValue(created);

      await repository.create(input);

      expect(mockPrismaContent.create).toHaveBeenCalledWith({
        data: {
          title: 'T',
          description: null,
          category: 'MATH',
          ageBand: '6-9',
          language: 'fr',
          url: 'http://x',
          rightsProof: null,
        },
      });
    });
  });

  describe('update', () => {
    it('should update and return content with only provided fields', async () => {
      const updated = { id: 'c-1', title: 'T2', description: null, category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x', rightsProof: null, isActive: true, createdAt: new Date(), updatedAt: new Date() };
      mockPrismaContent.update.mockResolvedValue(updated);

      const result = await repository.update('c-1', { title: 'T2' });

      expect(mockPrismaContent.update).toHaveBeenCalledWith({
        where: { id: 'c-1' },
        data: {
          title: 'T2',
          description: undefined,
          category: undefined,
          ageBand: undefined,
          language: undefined,
          url: undefined,
          rightsProof: undefined,
          isActive: undefined,
        },
      });
      expect(result.id).toBe('c-1');
    });
  });

  describe('delete', () => {
    it('should delete content by id', async () => {
      mockPrismaContent.delete.mockResolvedValue({});

      await repository.delete('c-1');

      expect(mockPrismaContent.delete).toHaveBeenCalledWith({ where: { id: 'c-1' } });
    });
  });
});

describe('PrismaContentProgressRepository', () => {
  let repository: PrismaContentProgressRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaContentProgressRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaContentProgressRepository>(PrismaContentProgressRepository);
  });

  describe('findByChildAndContent', () => {
    it('should return progress when found', async () => {
      const record = { id: 'p-1', childId: 'child-1', contentId: 'c-1', progress: 50, completedAt: null, createdAt: new Date() };
      mockPrismaContentProgress.findFirst.mockResolvedValue(record);

      const result = await repository.findByChildAndContent('child-1', 'c-1', 'fam-1');

      expect(mockPrismaContentProgress.findFirst).toHaveBeenCalledWith({
        where: { childId: 'child-1', contentId: 'c-1', child: { familyId: 'fam-1' } },
      });
      expect(result?.id).toBe('p-1');
      expect(result?.progress).toBe(50);
      expect(result?.completedAt).toBeUndefined();
    });

    it('should return null when not found', async () => {
      mockPrismaContentProgress.findFirst.mockResolvedValue(null);

      const result = await repository.findByChildAndContent('child-1', 'c-unknown', 'fam-1');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return progress', async () => {
      const input = { childId: 'child-1', contentId: 'c-1', progress: 30 };
      const created = { id: 'p-new', childId: 'child-1', contentId: 'c-1', progress: 30, completedAt: null, createdAt: new Date() };
      mockPrismaContentProgress.create.mockResolvedValue(created);

      const result = await repository.create(input, 'fam-1');

      expect(mockPrismaChild.findFirst).toHaveBeenCalledWith({
        where: { id: 'child-1', familyId: 'fam-1' },
        select: { id: true },
      });
      expect(mockPrismaContentProgress.create).toHaveBeenCalledWith({
        data: { childId: 'child-1', contentId: 'c-1', progress: 30 },
      });
      expect(result.id).toBe('p-new');
    });
  });

  describe('update', () => {
    it('should update and return progress', async () => {
      const updated = { id: 'p-1', childId: 'child-1', contentId: 'c-1', progress: 100, completedAt: new Date(), createdAt: new Date() };
      mockPrismaContentProgress.updateMany.mockResolvedValue({ count: 1 });
      mockPrismaContentProgress.findUniqueOrThrow.mockResolvedValue(updated);

      const result = await repository.update('p-1', { progress: 100, completedAt: new Date('2026-01-01') }, 'fam-1');

      expect(mockPrismaContentProgress.updateMany).toHaveBeenCalledWith({
        where: { id: 'p-1', child: { familyId: 'fam-1' } },
        data: { progress: 100, completedAt: new Date('2026-01-01') },
      });
      expect(result.progress).toBe(100);
    });

    it('should set completedAt to null when undefined', async () => {
      const updated = { id: 'p-1', childId: 'child-1', contentId: 'c-1', progress: 100, completedAt: null, createdAt: new Date() };
      mockPrismaContentProgress.updateMany.mockResolvedValue({ count: 1 });
      mockPrismaContentProgress.findUniqueOrThrow.mockResolvedValue(updated);

      await repository.update('p-1', { progress: 100 }, 'fam-1');

      expect(mockPrismaContentProgress.updateMany).toHaveBeenCalledWith({
        where: { id: 'p-1', child: { familyId: 'fam-1' } },
        data: { progress: 100, completedAt: null },
      });
    });
  });
});
