import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaSessionRepository } from './prisma-session.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaSession = {
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  updateMany: vi.fn(),
};

const mockPrismaService = {
  session: mockPrismaSession,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaSessionRepository', () => {
  let repository: PrismaSessionRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaSessionRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaSessionRepository>(PrismaSessionRepository);
  });

  describe('create', () => {
    it('should create and return a session', async () => {
      const input = { userId: 'user-1', deviceId: 'device-1', expiresAt: new Date('2026-02-01') };
      const created = {
        id: 'session-1',
        guardianId: 'user-1',
        refreshToken: 'refresh-token-abc',
        expiresAt: new Date('2026-02-01'),
        createdAt: new Date('2026-01-01'),
        revokedAt: null,
      };
      mockPrismaSession.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaSession.create).toHaveBeenCalledWith({
        data: {
          guardianId: 'user-1',
          refreshToken: expect.any(String),
          expiresAt: new Date('2026-02-01'),
        },
      });
      expect(result.id).toBe('session-1');
      expect(result.userId).toBe('user-1');
      expect(result.expiresAt).toEqual(new Date('2026-02-01'));
    });
  });

  describe('findById', () => {
    it('should return a session when found', async () => {
      const record = {
        id: 'session-1',
        guardianId: 'user-1',
        refreshToken: 'token-abc',
        expiresAt: new Date('2026-02-01'),
        createdAt: new Date('2026-01-01'),
        revokedAt: null,
      };
      mockPrismaSession.findUnique.mockResolvedValue(record);

      const result = await repository.findById('session-1');

      expect(mockPrismaSession.findUnique).toHaveBeenCalledWith({ where: { id: 'session-1' } });
      expect(result?.id).toBe('session-1');
      expect(result?.userId).toBe('user-1');
    });

    it('should return null when not found', async () => {
      mockPrismaSession.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('revoke', () => {
    it('should revoke a session by setting revokedAt', async () => {
      mockPrismaSession.update.mockResolvedValue({});

      await repository.revoke('session-1');

      expect(mockPrismaSession.update).toHaveBeenCalledWith({
        where: { id: 'session-1' },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  describe('revokeAllForUser', () => {
    it('should revoke all active sessions for a user', async () => {
      mockPrismaSession.updateMany.mockResolvedValue({ count: 2 });

      await repository.revokeAllForUser('user-1');

      expect(mockPrismaSession.updateMany).toHaveBeenCalledWith({
        where: { guardianId: 'user-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  describe('findActiveByUser', () => {
    it('should return active sessions for a user ordered by createdAt desc', async () => {
      const records = [
        { id: 'session-2', guardianId: 'user-1', refreshToken: 'tok2', expiresAt: new Date(), createdAt: new Date('2026-01-02'), revokedAt: null },
        { id: 'session-1', guardianId: 'user-1', refreshToken: 'tok1', expiresAt: new Date(), createdAt: new Date('2026-01-01'), revokedAt: null },
      ];
      mockPrismaSession.findMany.mockResolvedValue(records);

      const result = await repository.findActiveByUser('user-1');

      expect(mockPrismaSession.findMany).toHaveBeenCalledWith({
        where: { guardianId: 'user-1', revokedAt: null },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('session-2');
      expect(result[1].id).toBe('session-1');
    });

    it('should return an empty array when no active sessions', async () => {
      mockPrismaSession.findMany.mockResolvedValue([]);

      const result = await repository.findActiveByUser('user-empty');

      expect(result).toEqual([]);
    });
  });

  describe('findAllByUser', () => {
    it('should return all sessions (active and revoked) for a user ordered by createdAt desc', async () => {
      const records = [
        { id: 'session-2', guardianId: 'user-1', refreshToken: 'tok2', expiresAt: new Date(), createdAt: new Date('2026-01-02'), revokedAt: new Date() },
        { id: 'session-1', guardianId: 'user-1', refreshToken: 'tok1', expiresAt: new Date(), createdAt: new Date('2026-01-01'), revokedAt: null },
      ];
      mockPrismaSession.findMany.mockResolvedValue(records);

      const result = await repository.findAllByUser('user-1');

      expect(mockPrismaSession.findMany).toHaveBeenCalledWith({
        where: { guardianId: 'user-1' },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no sessions exist', async () => {
      mockPrismaSession.findMany.mockResolvedValue([]);

      const result = await repository.findAllByUser('user-empty');

      expect(result).toEqual([]);
    });
  });
});
