import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaAdminRepository } from './prisma-administration.repository.js';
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

describe('PrismaAdminRepository', () => {
  let repository: PrismaAdminRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaService.$executeRaw.mockResolvedValue(1);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAdminRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaAdminRepository>(PrismaAdminRepository);
  });

  describe('findAllFamilies', () => {
    it('should return families', async () => {
      const rows = [
        {
          id: 'f-1', email: 'parent@tiloo.app', isSuspended: false,
          lastSyncAt: new Date(), createdAt: new Date(), updatedAt: new Date(),
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAllFamilies({});

      expect(result).toHaveLength(1);
      expect(result[0].emailMasked).toContain('@tiloo.app');
      expect(result[0].accountState).toBe('active');
    });

    it('should filter by search and isSuspended', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAllFamilies({ search: 'parent', isSuspended: true });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('ILIKE');
      expect(call.sql).toContain('is_suspended');
      expect(call.sql).toContain('FROM families');
    });
  });

  describe('findFamilyById', () => {
    it('should return a family when found', async () => {
      const row = {
        id: 'f-1', email: 'parent@tiloo.app', isSuspended: false,
        lastSyncAt: new Date(), createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findFamilyById('f-1');

      expect(result?.id).toBe('f-1');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findFamilyById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('suspendFamily', () => {
    it('should suspend a family and log audit', async () => {
      mockPrismaService.$executeRaw.mockResolvedValue(1);

      await repository.suspendFamily('f-1', 'Abus', {
        userId: 'admin-1',
        email: 'admin@tiloo.app',
      });

      expect(mockPrismaService.$executeRaw).toHaveBeenCalledTimes(2);
      const updateCall = mockPrismaService.$executeRaw.mock.calls[0][0] as { sql: string };
      expect(updateCall.sql).toContain('is_suspended = true');
      const auditCall = mockPrismaService.$executeRaw.mock.calls[1][0] as { values: unknown[] };
      expect(auditCall.values).toContain('admin-1');
      expect(auditCall.values).toContain('family.suspend');
    });
  });

  describe('reactivateFamily', () => {
    it('should reactivate a family and log audit', async () => {
      mockPrismaService.$executeRaw.mockResolvedValue(1);

      await repository.reactivateFamily('f-1', 'Régularisation', {
        userId: 'admin-1',
        email: 'admin@tiloo.app',
      });

      expect(mockPrismaService.$executeRaw).toHaveBeenCalledTimes(2);
      const updateCall = mockPrismaService.$executeRaw.mock.calls[0][0] as { sql: string };
      expect(updateCall.sql).toContain('is_suspended = false');
      const auditCall = mockPrismaService.$executeRaw.mock.calls[1][0] as { values: unknown[] };
      expect(auditCall.values).toContain('admin-1');
      expect(auditCall.values).toContain('family.reactivate');
    });
  });

  describe('findDevicesByFamily', () => {
    it('should return devices for a family', async () => {
      const rows = [
        {
          id: 'd-1', name: 'Tablette', version: '2.0', syncStatus: 'synced',
          familyId: 'f-1', createdAt: new Date(), updatedAt: new Date(),
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findDevicesByFamily('f-1');

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Tablette');
    });
  });

  describe('revokeDevice', () => {
    it('should revoke a device and log audit', async () => {
      mockPrismaService.$executeRaw.mockResolvedValue(1);

      await repository.revokeDevice('d-1', 'Perte', {
        userId: 'admin-1',
        email: 'admin@tiloo.app',
      });

      expect(mockPrismaService.$executeRaw).toHaveBeenCalledTimes(2);
      const updateCall = mockPrismaService.$executeRaw.mock.calls[0][0] as { sql: string };
      expect(updateCall.sql).toContain('is_active = false');
      const auditCall = mockPrismaService.$executeRaw.mock.calls[1][0] as { values: unknown[] };
      expect(auditCall.values).toContain('device.revoke');
    });
  });

  describe('findAllAuditLogs', () => {
    it('should return audit logs', async () => {
      const rows = [
        {
          id: 'al-1', auteurId: 'g-1', auteurEmail: 'a@tiloo.app', action: 'family.suspend',
          cible: 'family:f-1', motif: 'Abus', date: new Date(), ip: null,
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAllAuditLogs({});

      expect(result).toHaveLength(1);
      expect(result[0].action).toBe('family.suspend');
    });

    it('should filter by auteurId, action, cible, dates', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAllAuditLogs({
        auteurId: 'g-1', action: 'family.suspend', cible: 'f-1',
        startDate: new Date('2026-01-01'), endDate: new Date('2026-12-31'),
      });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('auteur_id');
      expect(call.sql).toContain('action');
      expect(call.sql).toContain('cible');
      expect(call.sql).toContain('created_at');
    });
  });

  describe('countStats', () => {
    it('should return total families', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([{ count: '5' }]);

      const result = await repository.countStats({ indicator: 'total_families', minFamilies: 1 });

      expect(result.value).toBe(5);
      expect(result.masked).toBe(false);
    });

    it('should mask small counts', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([{ count: '3' }]);

      const result = await repository.countStats({ indicator: 'total_families', minFamilies: 10 });

      expect(result.value).toBe(0);
      expect(result.masked).toBe(true);
    });

    it('should reject unknown indicators', async () => {
      await expect(repository.countStats({ indicator: 'unknown' }))
        .rejects.toThrow('Unsupported statistics indicator: unknown');
    });
  });

  describe('countAllStats', () => {
    it('returns all dashboard counts from one query and masks small values', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([{
        total_families: 12n,
        total_enfants: 3n,
        total_appareils: 7n,
        familles_actives_30j: 4n,
        autorisations_retirees: 0n,
      }]);

      const result = await repository.countAllStats(10);

      expect(mockPrismaService.$queryRaw).toHaveBeenCalledTimes(1);
      const query = mockPrismaService.$queryRaw.mock.calls[0][0] as { sql: string };
      expect(query.sql).toContain('FROM families');
      expect(query.sql).toContain('FROM children');
      expect(query.sql).toContain('FROM devices');
      expect(result.total_families).toMatchObject({ value: 12, masked: false });
      expect(result.total_enfants).toMatchObject({ value: 0, masked: true });
      expect(result.familles_actives_30j).toMatchObject({ value: 0, masked: true });
      expect(result.autorisations_retirees).toMatchObject({ value: 0, masked: false });
      expect(result.total_families.dateDerniereActualisation)
        .toBe(result.total_enfants.dateDerniereActualisation);
    });
  });

  describe('logAudit', () => {
    it('should insert an audit log', async () => {
      mockPrismaService.$executeRaw.mockResolvedValue(1);

      await repository['logAudit']({
        action: 'test.action',
        cible: 'test:1',
        auteurId: 'g-1',
        auteurEmail: 'a@tiloo.app',
      });

      const call = mockPrismaService.$executeRaw.mock.calls[0][0] as { sql: string };
      expect(call.sql).toContain('INSERT INTO audit_log');
    });
  });

  describe('maskEmail', () => {
    it('should mask an email', async () => {
      // Access private method via cast
      const repo: any = repository;
      expect(repo.maskEmail('parent@tiloo.app')).toContain('@tiloo.app');
      expect(repo.maskEmail('ab@tiloo.app')).toBe('a*@tiloo.app');
    });
  });
});
