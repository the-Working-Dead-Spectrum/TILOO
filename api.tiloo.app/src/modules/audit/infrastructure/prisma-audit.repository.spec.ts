import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaAuditRepository } from './prisma-audit.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaAuditLog = {
  findMany: vi.fn(),
  create: vi.fn(),
  count: vi.fn(),
};

const mockPrismaService = {
  auditLog: mockPrismaAuditLog,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaAuditRepository', () => {
  let repository: PrismaAuditRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAuditRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaAuditRepository>(PrismaAuditRepository);
  });

  describe('findAll', () => {
    it('should return audit entries ordered by createdAt desc', async () => {
      const records = [
        { id: 'log-1', familyId: 'fam-1', guardianId: null, action: 'LOGIN', entity: null, entityId: null, details: null, createdAt: new Date('2026-01-02') },
        { id: 'log-2', familyId: 'fam-1', guardianId: null, action: 'LOGOUT', entity: null, entityId: null, details: null, createdAt: new Date('2026-01-01') },
      ];
      mockPrismaAuditLog.findMany.mockResolvedValue(records);

      const result = await repository.findAll({ familyId: 'fam-1' }, 'fam-1');

      expect(mockPrismaAuditLog.findMany).toHaveBeenCalledWith({
        where: { familyId: 'fam-1' },
        orderBy: { createdAt: 'desc' },
        take: 100,
        skip: 0,
      });
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('log-1');
      expect(result[1].id).toBe('log-2');
    });

    it('should apply guardianId and action filters', async () => {
      mockPrismaAuditLog.findMany.mockResolvedValue([]);

      await repository.findAll({ guardianId: 'guard-1', action: 'LOGIN', limit: 10, offset: 5 }, 'fam-1');

      expect(mockPrismaAuditLog.findMany).toHaveBeenCalledWith({
        where: { familyId: 'fam-1', guardianId: 'guard-1', action: 'LOGIN' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        skip: 5,
      });
    });

    it('should return an empty array when no entries', async () => {
      mockPrismaAuditLog.findMany.mockResolvedValue([]);

      const result = await repository.findAll({ familyId: 'fam-empty' }, 'fam-empty');

      expect(result).toEqual([]);
    });

    it('should convert null optional fields to undefined in domain', async () => {
      const record = {
        id: 'log-1',
        familyId: null,
        guardianId: null,
        action: 'LOGIN',
        entity: null,
        entityId: null,
        details: null,
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaAuditLog.findMany.mockResolvedValue([record]);

      const result = await repository.findAll({}, 'fam-1');

      expect(result[0].familyId).toBeUndefined();
      expect(result[0].guardianId).toBeUndefined();
      expect(result[0].entity).toBeUndefined();
      expect(result[0].entityId).toBeUndefined();
    });
  });

  describe('create', () => {
    it('should create and return an audit entry', async () => {
      const input = {
        familyId: 'fam-1',
        guardianId: 'guard-1',
        action: 'LOGIN',
        entity: 'Child',
        entityId: 'child-1',
        details: { ip: '192.168.1.1' },
      };
      const created = {
        id: 'log-new',
        familyId: 'fam-1',
        guardianId: 'guard-1',
        action: 'LOGIN',
        entity: 'Child',
        entityId: 'child-1',
        details: { ip: '192.168.1.1' },
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaAuditLog.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaAuditLog.create).toHaveBeenCalledWith({
        data: {
          familyId: 'fam-1',
          guardianId: 'guard-1',
          action: 'LOGIN',
          entity: 'Child',
          entityId: 'child-1',
          details: { ip: '192.168.1.1' },
        },
      });
      expect(result.id).toBe('log-new');
      expect(result.action).toBe('LOGIN');
      expect(result.details).toEqual({ ip: '192.168.1.1' });
    });

    it('should create an entry with only required fields', async () => {
      const input = { action: 'POLICY_UPDATE' };
      const created = {
        id: 'log-new',
        familyId: null,
        guardianId: null,
        action: 'POLICY_UPDATE',
        entity: null,
        entityId: null,
        details: null,
        createdAt: new Date(),
      };
      mockPrismaAuditLog.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaAuditLog.create).toHaveBeenCalledWith({
        data: {
          familyId: undefined,
          guardianId: undefined,
          action: 'POLICY_UPDATE',
          entity: undefined,
          entityId: undefined,
          details: undefined,
        },
      });
      expect(result.familyId).toBeUndefined();
      expect(result.guardianId).toBeUndefined();
    });
  });

  describe('countByAction', () => {
    it('should return the count of entries for an action', async () => {
      mockPrismaAuditLog.count.mockResolvedValue(3);

      const result = await repository.countByAction('LOGIN');

      expect(mockPrismaAuditLog.count).toHaveBeenCalledWith({ where: { action: 'LOGIN' } });
      expect(result).toBe(3);
    });

    it('should return zero when no entries match', async () => {
      mockPrismaAuditLog.count.mockResolvedValue(0);

      const result = await repository.countByAction('DELETE');

      expect(result).toBe(0);
    });
  });
});
