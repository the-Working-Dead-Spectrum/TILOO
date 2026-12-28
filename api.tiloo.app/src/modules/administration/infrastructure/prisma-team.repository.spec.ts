import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaTeamRepository } from './prisma-team.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockQueryRaw = vi.fn();
const mockQueryRawUnsafe = vi.fn();

const mockPrismaService = {
  $queryRaw: mockQueryRaw,
  $queryRawUnsafe: mockQueryRawUnsafe,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService & {
  $queryRaw: ReturnType<typeof vi.fn>;
  $queryRawUnsafe: ReturnType<typeof vi.fn>;
};

describe('PrismaTeamRepository', () => {
  let repository: PrismaTeamRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaTeamRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaTeamRepository>(PrismaTeamRepository);
  });

  describe('findAll', () => {
    it('should return team members', async () => {
      const rows = [
        {
          id: 't-1', email: 'a@tiloo.app', roles: JSON.stringify(['ADMIN']),
          isActive: true, mfaEnabled: false, lastLoginAt: new Date(),
          createdAt: new Date(), updatedAt: new Date(),
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAll({});

      expect(mockPrismaService.$queryRaw).toHaveBeenCalled();
      expect(result).toHaveLength(1);
      expect(result[0].email).toBe('a@tiloo.app');
      expect(result[0].roles).toEqual(['ADMIN']);
    });

    it('should filter by isActive', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAll({ isActive: true });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string };
      expect(call.query).toContain('is_active');
    });
  });

  describe('findById', () => {
    it('should return a member when found', async () => {
      const row = {
        id: 't-1', email: 'a@tiloo.app', roles: JSON.stringify(['ADMIN']),
        isActive: true, mfaEnabled: false, lastLoginAt: new Date(),
        createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findById('t-1');

      expect(result?.id).toBe('t-1');
      expect(result?.email).toBe('a@tiloo.app');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return a member when found', async () => {
      const row = {
        id: 't-1', email: 'a@tiloo.app', roles: JSON.stringify(['ADMIN']),
        isActive: true, mfaEnabled: false, lastLoginAt: new Date(),
        createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findByEmail('a@tiloo.app');

      expect(result?.email).toBe('a@tiloo.app');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findByEmail('unknown@tiloo.app');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a member', async () => {
      const input = { email: 'a@tiloo.app', passwordHash: 'hash', roles: ['ADMIN'], familyId: 'f-1' };
      const row = {
        id: 't-new', email: 'a@tiloo.app', roles: JSON.stringify(['ADMIN']),
        isActive: true, mfaEnabled: false, lastLoginAt: null,
        createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.create(input);

      expect(result.id).toBe('t-new');
      expect(result.email).toBe('a@tiloo.app');
    });
  });

  describe('update', () => {
    it('should update and return a member', async () => {
      const row = {
        id: 't-1', email: 'a@tiloo.app', roles: JSON.stringify(['ADMIN', 'EDITOR']),
        isActive: true, mfaEnabled: true, lastLoginAt: new Date(),
        createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.update('t-1', { roles: ['ADMIN', 'EDITOR'], mfaEnabled: true });

      expect(result.id).toBe('t-1');
      expect(result.mfaEnabled).toBe(true);
    });
  });

  describe('deactivate / reactivate', () => {
    it('should deactivate a member', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue({});

      await repository.deactivate('t-1');

      expect(mockPrismaService.$queryRaw).toHaveBeenCalled();
      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string };
      expect(call.query).toContain('is_active = false');
    });

    it('should reactivate a member', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue({});

      await repository.reactivate('t-1');

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string };
      expect(call.query).toContain('is_active = true');
    });
  });

  describe('revokeAllSessions', () => {
    it('should revoke sessions for a guardian', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue({});

      await repository.revokeAllSessions('g-1');

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string };
      expect(call.query).toContain('admin_session');
      expect(call.query).toContain('revoked_at');
    });
  });
});
