import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaPermissionRepository } from './prisma-permission.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaPermission = {
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
};

const mockPrismaService = {
  permission: mockPrismaPermission,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaPermissionRepository', () => {
  let repository: PrismaPermissionRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaPermissionRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaPermissionRepository>(PrismaPermissionRepository);
  });

  describe('findAll', () => {
    it('should return all permissions ordered by code', async () => {
      const records = [
        { id: 'p-1', code: 'users:read', description: null, createdAt: new Date('2026-01-01') },
        { id: 'p-2', code: 'users:write', description: null, createdAt: new Date('2026-01-02') },
      ];
      mockPrismaPermission.findMany.mockResolvedValue(records);

      const result = await repository.findAll();

      expect(mockPrismaPermission.findMany).toHaveBeenCalledWith({ orderBy: { code: 'asc' } });
      expect(result).toHaveLength(2);
      expect(result[0].code).toBe('users:read');
    });
  });

  describe('findByCode', () => {
    it('should return a permission when found', async () => {
      const record = { id: 'p-1', code: 'users:read', description: null, createdAt: new Date('2026-01-01') };
      mockPrismaPermission.findUnique.mockResolvedValue(record);
      const result = await repository.findByCode('users:read');
      expect(mockPrismaPermission.findUnique).toHaveBeenCalledWith({ where: { code: 'users:read' } });
      expect(result?.code).toBe('users:read');
    });

    it('should return null when not found', async () => {
      mockPrismaPermission.findUnique.mockResolvedValue(null);
      expect(await repository.findByCode('unknown:code')).toBeNull();
    });
  });

  describe('findByRoleId', () => {
    it('should return permissions linked to a role', async () => {
      const records = [
        { id: 'p-1', code: 'users:read', description: null, createdAt: new Date('2026-01-01') },
      ];
      mockPrismaPermission.findMany.mockResolvedValue(records);
      const result = await repository.findByRoleId('r-1');
      expect(mockPrismaPermission.findMany).toHaveBeenCalledWith({
        where: { roles: { some: { roleId: 'r-1' } } },
        select: { id: true, code: true, description: true, createdAt: true },
      });
      expect(result).toHaveLength(1);
      expect(result[0].code).toBe('users:read');
    });
  });

  describe('create', () => {
    it('should create and return a permission', async () => {
      const input = { code: 'roles:manage', description: 'Manage roles' };
      const created = { id: 'p-new', code: 'roles:manage', description: 'Manage roles', createdAt: new Date('2026-01-01') };
      mockPrismaPermission.create.mockResolvedValue(created);
      const result = await repository.create(input);
      expect(mockPrismaPermission.create).toHaveBeenCalledWith({
        data: { code: 'roles:manage', description: 'Manage roles' },
      });
      expect(result.id).toBe('p-new');
    });
  });
});
