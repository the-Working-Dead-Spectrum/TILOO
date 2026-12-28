import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaAdminRoleRepository } from './prisma-admin-role.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaAdminRole = {
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
};

const mockPrismaUserAdminRole = {
  findMany: vi.fn(),
  create: vi.fn(),
  deleteMany: vi.fn(),
};

const mockPrismaService = {
  adminRole: mockPrismaAdminRole,
  userAdminRole: mockPrismaUserAdminRole,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaAdminRoleRepository', () => {
  let repository: PrismaAdminRoleRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAdminRoleRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaAdminRoleRepository>(PrismaAdminRoleRepository);
  });

  describe('findAll', () => {
    it('should return all roles ordered by name', async () => {
      const records = [
        { id: 'r-1', name: 'ADMIN', description: null, createdAt: new Date('2026-01-01') },
        { id: 'r-2', name: 'PARENT', description: null, createdAt: new Date('2026-01-02') },
      ];
      mockPrismaAdminRole.findMany.mockResolvedValue(records);

      const result = await repository.findAll();

      expect(mockPrismaAdminRole.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('ADMIN');
      expect(result[0].createdAt).toEqual(new Date('2026-01-01'));
    });
  });

  describe('findById', () => {
    it('should return a role when found', async () => {
      const record = { id: 'r-1', name: 'ADMIN', description: null, createdAt: new Date('2026-01-01') };
      mockPrismaAdminRole.findUnique.mockResolvedValue(record);
      const result = await repository.findById('r-1');
      expect(mockPrismaAdminRole.findUnique).toHaveBeenCalledWith({ where: { id: 'r-1' } });
      expect(result?.id).toBe('r-1');
      expect(result?.name).toBe('ADMIN');
    });

    it('should return null when not found', async () => {
      mockPrismaAdminRole.findUnique.mockResolvedValue(null);
      expect(await repository.findById('unknown')).toBeNull();
    });
  });

  describe('findByName', () => {
    it('should return a role when found', async () => {
      const record = { id: 'r-1', name: 'ADMIN', description: null, createdAt: new Date('2026-01-01') };
      mockPrismaAdminRole.findUnique.mockResolvedValue(record);
      const result = await repository.findByName('ADMIN');
      expect(mockPrismaAdminRole.findUnique).toHaveBeenCalledWith({ where: { name: 'ADMIN' } });
      expect(result?.name).toBe('ADMIN');
    });

    it('should return null when not found', async () => {
      mockPrismaAdminRole.findUnique.mockResolvedValue(null);
      expect(await repository.findByName('UNKNOWN')).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return roles assigned to a user', async () => {
      const records = [
        {
          userId: 'user-1',
          roleId: 'r-1',
          role: { id: 'r-1', name: 'ADMIN', description: null, createdAt: new Date('2026-01-01') },
        },
      ];
      mockPrismaUserAdminRole.findMany.mockResolvedValue(records);
      const result = await repository.findByUserId('user-1');
      expect(mockPrismaUserAdminRole.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { role: true },
      });
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('ADMIN');
    });
  });

  describe('create', () => {
    it('should create and return a role', async () => {
      const input = { name: 'MODERATOR', description: 'Can edit content' };
      const created = { id: 'r-new', name: 'MODERATOR', description: 'Can edit content', createdAt: new Date('2026-01-01') };
      mockPrismaAdminRole.create.mockResolvedValue(created);
      const result = await repository.create(input);
      expect(mockPrismaAdminRole.create).toHaveBeenCalledWith({
        data: { name: 'MODERATOR', description: 'Can edit content' },
      });
      expect(result.id).toBe('r-new');
    });
  });

  describe('assignToUser', () => {
    it('should create a user-admin-role link', async () => {
      await repository.assignToUser('user-1', 'r-1');
      expect(mockPrismaUserAdminRole.create).toHaveBeenCalledWith({ data: { userId: 'user-1', roleId: 'r-1' } });
    });
  });

  describe('removeFromUser', () => {
    it('should delete the user-admin-role link', async () => {
      await repository.removeFromUser('user-1', 'r-1');
      expect(mockPrismaUserAdminRole.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1', roleId: 'r-1' } });
    });
  });
});
