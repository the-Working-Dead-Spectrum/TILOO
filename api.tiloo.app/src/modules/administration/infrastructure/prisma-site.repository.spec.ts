import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaSiteRepository } from './prisma-site.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockQueryRaw = vi.fn();
const mockExecuteRaw = vi.fn();

const mockPrismaService = {
  $queryRaw: mockQueryRaw,
  $executeRaw: mockExecuteRaw,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService & {
  $queryRaw: ReturnType<typeof vi.fn>;
  $executeRaw: ReturnType<typeof vi.fn>;
};

describe('PrismaSiteRepository', () => {
  let repository: PrismaSiteRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaService.$executeRaw.mockResolvedValue(1);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaSiteRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaSiteRepository>(PrismaSiteRepository);
  });

  describe('findAll', () => {
    it('should return sites', async () => {
      const rows = [
        {
          id: 's-1', name: 'Site1', url: 'http://x', ageBand: '6-9', category: 'EDU',
          status: 'propose', reportCount: 0, createdAt: new Date(), updatedAt: new Date(),
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAll({});

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Site1');
    });

    it('should filter by status', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAll({ status: 'signale' });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('status');
      expect(call.sql).toContain('FROM sites');
    });
  });

  describe('findById', () => {
    it('should return a site when found', async () => {
      const row = {
        id: 's-1', name: 'Site1', url: 'http://x', ageBand: '6-9', category: 'EDU',
        status: 'propose', reportCount: 0, createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findById('s-1');

      expect(result?.id).toBe('s-1');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a site', async () => {
      const input = { name: 'Site1', url: 'http://x', ageBand: '6-9', category: 'EDU' };
      const row = {
        id: 's-new', name: 'Site1', url: 'http://x', ageBand: '6-9', category: 'EDU',
        status: 'propose', reportCount: 0, createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.create(input);

      expect(result.id).toBe('s-new');
      expect(result.status).toBe('propose');
    });
  });

  describe('update', () => {
    it('should update and return a site', async () => {
      const row = {
        id: 's-1', name: 'Site2', url: 'http://x', ageBand: '6-9', category: 'EDU',
        status: 'signale', reportCount: 0, createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.update('s-1', { name: 'Site2', status: 'signale' });

      expect(result.name).toBe('Site2');
      expect(result.status).toBe('signale');
    });

    it('treats a malicious value as a bound parameter, not raw SQL', async () => {
      const row = {
        id: 's-1', name: 'Site2', url: 'http://x', ageBand: '6-9', category: 'EDU',
        status: 'signale', reportCount: 0, createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      await repository.update('s-1', { name: "'; DROP TABLE site; --" });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string; values: unknown[] };
      // The malicious string must NOT be interpolated raw into the query text
      expect(call.sql).not.toContain("'; DROP TABLE site; --");
      // It must be passed as a bound parameter value
      expect(call.values).toContain("'; DROP TABLE site; --");
      // The query must use parameterized placeholders
      expect(call.sql).toContain('name = ?');
      expect(call.sql).toContain('UPDATE sites');
    });
  });

  describe('delete', () => {
    it('should delete site by id', async () => {
      mockPrismaService.$executeRaw.mockResolvedValue(1);

      await repository.delete('s-1');

      const call = mockPrismaService.$executeRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('DELETE FROM sites');
    });
  });

  describe('findReports', () => {
    it('should return site reports', async () => {
      const rows = [
        { id: 'sr-1', siteId: 's-1', reporterId: 'g-1', reason: 'Inappropriate', status: 'ouvert', createdAt: new Date(), processedAt: null },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findReports({});

      expect(result).toHaveLength(1);
      expect(result[0].reason).toBe('Inappropriate');
    });

    it('should filter by siteId and status', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findReports({ siteId: 's-1', status: 'ouvert' });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('site_id');
      expect(call.sql).toContain('status');
    });
  });

  describe('processReport', () => {
    it('should process a report', async () => {
      const row = {
        id: 'sr-1', siteId: 's-1', reporterId: 'g-1', reason: 'Inappropriate', status: 'traite',
        createdAt: new Date(), processedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.processReport('sr-1', 'traite', 'g-1');

      expect(result?.status).toBe('traite');
    });

    it('should return null if not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.processReport('unknown', 'traite', 'g-1');

      expect(result).toBeNull();
    });
  });
});
