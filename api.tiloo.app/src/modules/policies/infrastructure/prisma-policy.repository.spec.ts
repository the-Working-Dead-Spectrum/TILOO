import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaPolicyRepository } from './prisma-policy.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaPolicy = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};
const mockPrismaChild = { findFirst: vi.fn() };

const mockPrismaService = {
  policy: mockPrismaPolicy,
  child: mockPrismaChild,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaPolicyRepository', () => {
  let repository: PrismaPolicyRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaChild.findFirst.mockResolvedValue({ id: 'child-1' });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaPolicyRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaPolicyRepository>(PrismaPolicyRepository);
  });

  describe('findCurrentByChild', () => {
    it('should return the current published policy for a child', async () => {
      const record = {
        id: 'policy-1',
        childId: 'child-1',
        familyId: 'fam-1',
        version: 3,
        status: 'PUBLISHED',
        publishedAt: new Date('2026-01-01'),
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaPolicy.findFirst.mockResolvedValue(record);

      const result = await repository.findCurrentByChild('child-1', 'fam-1');

      expect(mockPrismaPolicy.findFirst).toHaveBeenCalledWith({
        where: { childId: 'child-1', familyId: 'fam-1', status: 'PUBLISHED' },
        orderBy: { version: 'desc' },
      });
      expect(result?.version).toBe(3);
      expect(result?.status).toBe('PUBLISHED');
    });

    it('should return null when no published policy', async () => {
      mockPrismaPolicy.findFirst.mockResolvedValue(null);

      const result = await repository.findCurrentByChild('child-1', 'fam-1');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return a policy when found', async () => {
      const record = {
        id: 'policy-1',
        childId: 'child-1',
        familyId: 'fam-1',
        version: 1,
        status: 'DRAFT',
        publishedAt: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaPolicy.findFirst.mockResolvedValue(record);

      const result = await repository.findById('policy-1', 'fam-1');

      expect(mockPrismaPolicy.findFirst).toHaveBeenCalledWith({ where: { id: 'policy-1', familyId: 'fam-1' } });
      expect(result?.id).toBe('policy-1');
      expect(result?.publishedAt).toBeUndefined();
    });

    it('should return null when not found', async () => {
      mockPrismaPolicy.findFirst.mockResolvedValue(null);

      const result = await repository.findById('unknown', 'fam-1');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a policy with version 1', async () => {
      const input = { childId: 'child-1', familyId: 'fam-1' };
      const created = {
        id: 'policy-new',
        childId: 'child-1',
        familyId: 'fam-1',
        version: 1,
        status: 'DRAFT',
        publishedAt: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaPolicy.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaChild.findFirst).toHaveBeenCalledWith({
        where: { id: 'child-1', familyId: 'fam-1' },
        select: { id: true },
      });
      expect(mockPrismaPolicy.create).toHaveBeenCalledWith({
        data: { childId: 'child-1', familyId: 'fam-1', status: 'DRAFT', version: 1 },
      });
      expect(result.version).toBe(1);
      expect(result.status).toBe('DRAFT');
    });

    it('should accept a custom status on creation', async () => {
      const input = { childId: 'child-1', familyId: 'fam-1', status: 'PUBLISHED' };
      const created = {
        id: 'policy-new',
        childId: 'child-1',
        familyId: 'fam-1',
        version: 1,
        status: 'PUBLISHED',
        publishedAt: new Date('2026-01-01'),
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaPolicy.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaPolicy.create).toHaveBeenCalledWith({
        data: { childId: 'child-1', familyId: 'fam-1', status: 'PUBLISHED', version: 1 },
      });
      expect(result.status).toBe('PUBLISHED');
    });
  });

  describe('updateWithOptimisticLock', () => {
    it('should update and increment version when expected matches', async () => {
      const updated = {
        id: 'policy-1',
        childId: 'child-1',
        familyId: 'fam-1',
        version: 2,
        status: 'PUBLISHED',
        publishedAt: new Date('2026-01-02'),
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaPolicy.update.mockResolvedValue(updated);

      const result = await repository.updateWithOptimisticLock('policy-1', 1, { status: 'PUBLISHED' }, 'fam-1');

      expect(mockPrismaPolicy.update).toHaveBeenCalledWith({
        where: { id: 'policy-1', version: 1, familyId: 'fam-1' },
        data: expect.objectContaining({ status: 'PUBLISHED', version: { increment: 1 }, publishedAt: expect.any(Date) }),
      });
      expect(result.version).toBe(2);
      expect(result.status).toBe('PUBLISHED');
    });

    it('should update only status when provided', async () => {
      const updated = {
        id: 'policy-1',
        childId: 'child-1',
        familyId: 'fam-1',
        version: 2,
        status: 'PUBLISHED',
        publishedAt: new Date('2026-01-02'),
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaPolicy.update.mockResolvedValue(updated);

      await repository.updateWithOptimisticLock('policy-1', 1, {}, 'fam-1');

      expect(mockPrismaPolicy.update).toHaveBeenCalledWith({
        where: { id: 'policy-1', version: 1, familyId: 'fam-1' },
        data: { version: { increment: 1 } },
      });
    });
  });

  it('should refuse to create a policy for a child outside the family', async () => {
    mockPrismaChild.findFirst.mockResolvedValue(null);

    await expect(repository.create({ childId: 'child-outside', familyId: 'fam-1' })).rejects.toThrow('Child not found');
    expect(mockPrismaPolicy.create).not.toHaveBeenCalled();
  });
});
