import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaFamilyRepository } from './prisma-family.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaFamily = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaService = {
  family: mockPrismaFamily,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaFamilyRepository', () => {
  let repository: PrismaFamilyRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaFamilyRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaFamilyRepository>(PrismaFamilyRepository);
  });

  describe('findById', () => {
    it('should return a family when found', async () => {
      const familyRecord = {
        id: 'fam-1',
        name: 'Famille Dupont',
        timezone: 'Europe/Paris',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaFamily.findUnique.mockResolvedValue(familyRecord);

      const result = await repository.findById('fam-1');

      expect(mockPrismaFamily.findUnique).toHaveBeenCalledWith({ where: { id: 'fam-1' } });
      expect(result).toEqual({
        id: 'fam-1',
        name: 'Famille Dupont',
        timezone: 'Europe/Paris',
        createdAt: familyRecord.createdAt,
        updatedAt: familyRecord.updatedAt,
      });
    });

    it('should return null when not found', async () => {
      mockPrismaFamily.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('findByGuardian', () => {
    it('should return a family linked to the guardian', async () => {
      const familyRecord = {
        id: 'fam-1',
        name: 'Famille Dupont',
        timezone: 'Europe/Paris',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaFamily.findFirst.mockResolvedValue(familyRecord);

      const result = await repository.findByGuardian('guardian-1');

      expect(mockPrismaFamily.findFirst).toHaveBeenCalledWith({
        where: { guardians: { some: { id: 'guardian-1' } } },
      });
      expect(result?.id).toBe('fam-1');
    });

    it('should return null when no family linked', async () => {
      mockPrismaFamily.findFirst.mockResolvedValue(null);

      const result = await repository.findByGuardian('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a family', async () => {
      const input = { name: 'Nouvelle Famille', timezone: 'UTC' };
      const createdRecord = {
        id: 'fam-new',
        name: 'Nouvelle Famille',
        timezone: 'UTC',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaFamily.create.mockResolvedValue(createdRecord);

      const result = await repository.create(input);

      expect(mockPrismaFamily.create).toHaveBeenCalledWith({
        data: { name: 'Nouvelle Famille', timezone: 'UTC' },
      });
      expect(result.id).toBe('fam-new');
      expect(result.name).toBe('Nouvelle Famille');
      expect(result.timezone).toBe('UTC');
    });

    it('should handle optional name', async () => {
      const input = { timezone: 'UTC' };
      const createdRecord = {
        id: 'fam-new',
        name: null,
        timezone: 'UTC',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaFamily.create.mockResolvedValue(createdRecord);

      const result = await repository.create(input);

      expect(mockPrismaFamily.create).toHaveBeenCalledWith({
        data: { name: null, timezone: 'UTC' },
      });
      expect(result.name).toBeUndefined();
    });
  });

  describe('update', () => {
    it('should update and return a family', async () => {
      const updatedRecord = {
        id: 'fam-1',
        name: 'Nom Modifié',
        timezone: 'Europe/Paris',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-03'),
      };
      mockPrismaFamily.update.mockResolvedValue(updatedRecord);

      const result = await repository.update({
        where: { id: 'fam-1' },
        data: { name: 'Nom Modifié' },
      });

      expect(mockPrismaFamily.update).toHaveBeenCalledWith({
        where: { id: 'fam-1' },
        data: { name: 'Nom Modifié', timezone: undefined },
      });
      expect(result.id).toBe('fam-1');
      expect(result.name).toBe('Nom Modifié');
    });
  });
});
