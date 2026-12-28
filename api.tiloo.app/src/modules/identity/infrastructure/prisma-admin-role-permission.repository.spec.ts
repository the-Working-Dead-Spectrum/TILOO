import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaAdminRolePermissionRepository } from './prisma-admin-role-permission.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaAdminRolePermission = {
  create: vi.fn(),
  deleteMany: vi.fn(),
  findMany: vi.fn(),
};

const mockPrismaService = {
  adminRolePermission: mockPrismaAdminRolePermission,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaAdminRolePermissionRepository', () => {
  let repository: PrismaAdminRolePermissionRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAdminRolePermissionRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaAdminRolePermissionRepository>(PrismaAdminRolePermissionRepository);
  });

  describe('assign', () => {
    it('should link a role and a permission', async () => {
      await repository.assign('r-1', 'p-1');
      expect(mockPrismaAdminRolePermission.create).toHaveBeenCalledWith({
        data: { roleId: 'r-1', permissionId: 'p-1' },
      });
    });
  });

  describe('remove', () => {
    it('should unlink a role and a permission', async () => {
      await repository.remove('r-1', 'p-1');
      expect(mockPrismaAdminRolePermission.deleteMany).toHaveBeenCalledWith({
        where: { roleId: 'r-1', permissionId: 'p-1' },
      });
    });
  });

  describe('findPermissionsByRoleId', () => {
    it('should return permission codes for a role', async () => {
      const records = [
        { roleId: 'r-1', permissionId: 'p-1', permission: { id: 'p-1', code: 'users:read' } },
        { roleId: 'r-1', permissionId: 'p-2', permission: { id: 'p-2', code: 'users:write' } },
      ];
      mockPrismaAdminRolePermission.findMany.mockResolvedValue(records);
      const result = await repository.findPermissionsByRoleId('r-1');
      expect(mockPrismaAdminRolePermission.findMany).toHaveBeenCalledWith({
        where: { roleId: 'r-1' },
        include: { permission: true },
      });
      expect(result).toEqual(['users:read', 'users:write']);
    });
  });
});
