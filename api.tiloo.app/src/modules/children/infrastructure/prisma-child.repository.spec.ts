import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaChildRepository } from './prisma-child.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaChild = {
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const mockPrismaService = {
  child: mockPrismaChild,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaChildRepository', () => {
  let repository: PrismaChildRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaChildRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaChildRepository>(PrismaChildRepository);
  });

  describe('findById', () => {
    it('should return a child when found', async () => {
      const record = {
        id: 'child-1',
        familyId: 'fam-1',
        pseudonym: 'Léo',
        avatar: null,
        ageBand: '6-9',
        language: 'fr',
        profileCode: null,
        isActive: true,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaChild.findUnique.mockResolvedValue(record);

      const result = await repository.findById('child-1');

      expect(mockPrismaChild.findUnique).toHaveBeenCalledWith({ where: { id: 'child-1' } });
      expect(result).toEqual({
        id: 'child-1',
        familyId: 'fam-1',
        pseudonym: 'Léo',
        avatar: undefined,
        ageBand: '6-9',
        language: 'fr',
        profileCode: undefined,
        isActive: true,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      });
    });

    it('should return null when not found', async () => {
      mockPrismaChild.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('findByFamily', () => {
    it('should return all children of a family', async () => {
      const records = [
        { id: 'child-1', familyId: 'fam-1', pseudonym: 'Léo', avatar: null, ageBand: '6-9', language: 'fr', profileCode: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
        { id: 'child-2', familyId: 'fam-1', pseudonym: 'Léa', avatar: null, ageBand: '3-6', language: 'fr', profileCode: null, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      ];
      mockPrismaChild.findMany.mockResolvedValue(records);

      const result = await repository.findByFamily('fam-1');

      expect(mockPrismaChild.findMany).toHaveBeenCalledWith({ where: { familyId: 'fam-1' } });
      expect(result).toHaveLength(2);
      expect(result[0].pseudonym).toBe('Léo');
      expect(result[1].pseudonym).toBe('Léa');
    });

    it('should return an empty array when no children', async () => {
      mockPrismaChild.findMany.mockResolvedValue([]);

      const result = await repository.findByFamily('fam-empty');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a child', async () => {
      const input = { familyId: 'fam-1', pseudonym: 'Nouvel Enfant', ageBand: '10-12', language: 'fr' };
      const created = {
        id: 'child-new',
        familyId: 'fam-1',
        pseudonym: 'Nouvel Enfant',
        avatar: null,
        ageBand: '10-12',
        language: 'fr',
        profileCode: null,
        isActive: true,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaChild.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaChild.create).toHaveBeenCalledWith({
        data: { familyId: 'fam-1', pseudonym: 'Nouvel Enfant', avatar: null, ageBand: '10-12', language: 'fr' },
      });
      expect(result.id).toBe('child-new');
      expect(result.pseudonym).toBe('Nouvel Enfant');
    });

    it('should handle optional avatar', async () => {
      const input = { familyId: 'fam-1', pseudonym: 'Test', avatar: 'http://example.com/avatar.png', ageBand: '6-9', language: 'fr' };
      const created = {
        id: 'child-new',
        familyId: 'fam-1',
        pseudonym: 'Test',
        avatar: 'http://example.com/avatar.png',
        ageBand: '6-9',
        language: 'fr',
        profileCode: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockPrismaChild.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaChild.create).toHaveBeenCalledWith({
        data: { familyId: 'fam-1', pseudonym: 'Test', avatar: 'http://example.com/avatar.png', ageBand: '6-9', language: 'fr' },
      });
      expect(result.avatar).toBe('http://example.com/avatar.png');
    });
  });

  describe('update', () => {
    it('should update and return a child', async () => {
      const updated = {
        id: 'child-1',
        familyId: 'fam-1',
        pseudonym: 'Léo Modifié',
        avatar: null,
        ageBand: '6-9',
        language: 'fr',
        profileCode: null,
        isActive: true,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-03'),
      };
      mockPrismaChild.update.mockResolvedValue(updated);

      const result = await repository.update({
        where: { id: 'child-1' },
        data: { pseudonym: 'Léo Modifié' },
      });

      expect(mockPrismaChild.update).toHaveBeenCalledWith({
        where: { id: 'child-1' },
        data: { pseudonym: 'Léo Modifié', avatar: undefined, ageBand: undefined, language: undefined, isActive: undefined },
      });
      expect(result.pseudonym).toBe('Léo Modifié');
    });
  });

  describe('delete', () => {
    it('should delete a child', async () => {
      mockPrismaChild.delete.mockResolvedValue({});

      await repository.delete('child-1');

      expect(mockPrismaChild.delete).toHaveBeenCalledWith({ where: { id: 'child-1' } });
    });
  });
});
