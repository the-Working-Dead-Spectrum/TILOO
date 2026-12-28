import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaTicketRepository } from './prisma-ticket.repository.js';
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

describe('PrismaTicketRepository', () => {
  let repository: PrismaTicketRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaTicketRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaTicketRepository>(PrismaTicketRepository);
  });

  describe('findAll', () => {
    it('should return tickets', async () => {
      const rows = [
        {
          id: 'tk-1', title: 'T1', description: 'D1', familyId: 'f-1', status: 'ouvert',
          assigneeId: 'g-1', createdById: 'g-1', createdAt: new Date(), updatedAt: new Date(), resolvedAt: null,
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAll({});

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('ouvert');
    });

    it('should filter by status', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAll({ status: 'resolu' });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string };
      expect(call.query).toContain('status');
    });
  });

  describe('findById', () => {
    it('should return a ticket when found', async () => {
      const row = {
        id: 'tk-1', title: 'T1', description: 'D1', familyId: 'f-1', status: 'ouvert',
        assigneeId: 'g-1', createdById: 'g-1', createdAt: new Date(), updatedAt: new Date(), resolvedAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findById('tk-1');

      expect(result?.id).toBe('tk-1');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a ticket', async () => {
      const input = { title: 'T1', description: 'D1', familyId: 'f-1', assigneeId: 'g-1', createdById: 'g-1' };
      const row = {
        id: 'tk-new', title: 'T1', description: 'D1', familyId: 'f-1', status: 'ouvert',
        assigneeId: 'g-1', createdById: 'g-1', createdAt: new Date(), updatedAt: new Date(), resolvedAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.create(input);

      expect(result.id).toBe('tk-new');
      expect(result.status).toBe('ouvert');
    });
  });

  describe('update', () => {
    it('should update and return a ticket', async () => {
      const row = {
        id: 'tk-1', title: 'T1', description: 'D1', familyId: 'f-1', status: 'resolu',
        assigneeId: 'g-1', createdById: 'g-1', createdAt: new Date(), updatedAt: new Date(), resolvedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.update('tk-1', { status: 'resolu' });

      expect(result.status).toBe('resolu');
    });

    it('treats a malicious value as a bound parameter, not raw SQL', async () => {
      const row = {
        id: 'tk-1', title: 'T1', description: 'D1', familyId: 'f-1', status: 'resolu',
        assigneeId: 'g-1', createdById: 'g-1', createdAt: new Date(), updatedAt: new Date(), resolvedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      await repository.update('tk-1', { status: "'; DROP TABLE support_ticket; --" as any });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string; values: unknown[] };
      expect(call.query).not.toContain("'; DROP TABLE support_ticket; --");
      expect(call.values).toContain("'; DROP TABLE support_ticket; --");
      expect(call.query).toContain('status = $1');
    });
  });

  describe('findResponses', () => {
    it('should return responses for a ticket', async () => {
      const rows = [
        { id: 'r-1', ticketId: 'tk-1', authorId: 'g-1', authorEmail: 'a@tiloo.app', message: 'Hello', createdAt: new Date() },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findResponses('tk-1');

      expect(result).toHaveLength(1);
      expect(result[0].message).toBe('Hello');
    });
  });

  describe('createResponse', () => {
    it('should create and return a response', async () => {
      const input = { ticketId: 'tk-1', message: 'Reply' };
      const row = {
        id: 'r-new', ticketId: 'tk-1', authorId: 'g-1', authorEmail: 'a@tiloo.app', message: 'Reply', createdAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.createResponse(input, 'g-1', 'a@tiloo.app');

      expect(result.id).toBe('r-new');
      expect(result.message).toBe('Reply');
    });
  });
});
