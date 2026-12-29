import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaUserAdminRoleRepository } from './prisma-user-admin-role.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaUserAdminRole = {
  findMany: vi.fn(),
  upsert: vi.fn(),
  deleteMany: vi.fn(),
};

const mockPrismaService = {
  userAdminRole: mockPrismaUserAdminRole,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaUserAdminRoleRepository', () => {
  let repository: PrismaUserAdminRoleRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaUserAdminRoleRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaUserAdminRoleRepository>(PrismaUserAdminRoleRepository);
  });

  describe('findRolesByUserId', () => {
    it('should return role names assigned to a user', async () => {
      const records = [
        { userId: 'user-1', roleId: 'r-1', role: { id: 'r-1', name: 'ADMIN' } },
        { userId: 'user-1', roleId: 'r-2', role: { id: 'r-2', name: 'PARENT' } },
      ];
      mockPrismaUserAdminRole.findMany.mockResolvedValue(records);
      const result = await repository.findRolesByUserId('user-1');
      expect(mockPrismaUserAdminRole.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { role: true },
      });
      expect(result).toEqual(['ADMIN', 'PARENT']);
    });

    it('should return an empty array when no roles', async () => {
      mockPrismaUserAdminRole.findMany.mockResolvedValue([]);
      expect(await repository.findRolesByUserId('user-empty')).toEqual([]);
    });
  });

  describe('assign', () => {
    it('should create a user-admin-role link', async () => {
      await repository.assign('user-1', 'r-1');
      expect(mockPrismaUserAdminRole.upsert).toHaveBeenCalledWith({
        where: { userId_roleId: { userId: 'user-1', roleId: 'r-1' } },
        update: {},
        create: { userId: 'user-1', roleId: 'r-1' },
      });
    });
  });

  describe('remove', () => {
    it('should delete the user-admin-role link', async () => {
      await repository.remove('user-1', 'r-1');
      expect(mockPrismaUserAdminRole.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1', roleId: 'r-1' } });
    });
  });
});
