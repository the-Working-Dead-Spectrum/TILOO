import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaContentRepository } from './prisma-content.repository.js';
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

describe('PrismaContentRepository (admin)', () => {
  let repository: PrismaContentRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaService.$executeRaw.mockResolvedValue(1);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaContentRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaContentRepository>(PrismaContentRepository);
  });

  describe('findAll', () => {
    it('should return content items', async () => {
      const rows = [
        {
          id: 'c-1', title: 'T1', description: null, category: 'MATH', ageBand: '6-9',
          language: 'fr', url: 'http://x', rightsProof: null, status: 'publie',
          previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
          publishedAt: new Date(), withdrawnAt: null,
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAll({});

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('publie');
    });

    it('should filter by status', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAll({ status: 'brouillon' });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('status');
    });
  });

  describe('findById', () => {
    it('should return content when found', async () => {
      const row = {
        id: 'c-1', title: 'T1', description: null, category: 'MATH', ageBand: '6-9',
        language: 'fr', url: 'http://x', rightsProof: null, status: 'publie',
        previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
        publishedAt: new Date(), withdrawnAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findById('c-1');

      expect(result?.id).toBe('c-1');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return content', async () => {
      const input = { title: 'T', category: 'MATH', ageBand: '6-9', language: 'fr', url: 'http://x' };
      const row = {
        id: 'c-new', title: 'T', description: null, category: 'MATH', ageBand: '6-9',
        language: 'fr', url: 'http://x', rightsProof: null, status: 'brouillon',
        previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
        publishedAt: null, withdrawnAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.create(input);

      expect(result.id).toBe('c-new');
      expect(result.status).toBe('brouillon');
    });
  });

  describe('update', () => {
    it('should update and return content', async () => {
      const row = {
        id: 'c-1', title: 'T2', description: null, category: 'MATH', ageBand: '6-9',
        language: 'fr', url: 'http://x', rightsProof: null, status: 'publie',
        previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
        publishedAt: new Date(), withdrawnAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.update('c-1', { title: 'T2', status: 'publie' });

      expect(result.title).toBe('T2');
      expect(result.status).toBe('publie');
    });

    it('treats a malicious value as a bound parameter, not raw SQL', async () => {
      const row = {
        id: 'c-1', title: 'T2', description: null, category: 'MATH', ageBand: '6-9',
        language: 'fr', url: 'http://x', rightsProof: null, status: 'publie',
        previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
        publishedAt: new Date(), withdrawnAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      await repository.update('c-1', { title: "'; DROP TABLE educational_content; --" });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string; values: unknown[] };
      expect(call.sql).not.toContain("'; DROP TABLE educational_content; --");
      expect(call.values).toContain("'; DROP TABLE educational_content; --");
      expect(call.sql).toContain('title = ?');
    });
  });

  describe('delete', () => {
    it('should delete content by id', async () => {
      mockPrismaService.$executeRaw.mockResolvedValue(1);

      await repository.delete('c-1');

      const call = mockPrismaService.$executeRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('DELETE FROM educational_content');
    });
  });

  describe('publish', () => {
    it('should publish content', async () => {
      const row = {
        id: 'c-1', title: 'T1', description: null, category: 'MATH', ageBand: '6-9',
        language: 'fr', url: 'http://x', rightsProof: null, status: 'publie',
        previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
        publishedAt: new Date(), withdrawnAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.publish('c-1', 'g-1');

      expect(result?.status).toBe('publie');
    });

    it('should return null if already withdrawn', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.publish('c-1', 'g-1');

      expect(result).toBeNull();
    });
  });

  describe('withdraw', () => {
    it('should withdraw content', async () => {
      const row = {
        id: 'c-1', title: 'T1', description: null, category: 'MATH', ageBand: '6-9',
        language: 'fr', url: 'http://x', rightsProof: null, status: 'retire',
        previewUrl: null, createdAt: new Date(), updatedAt: new Date(),
        publishedAt: new Date(), withdrawnAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.withdraw('c-1', 'g-1');

      expect(result?.status).toBe('retire');
    });
  });
});
