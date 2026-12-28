import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaComplianceRepository } from './prisma-compliance.repository.js';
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

describe('PrismaComplianceRepository', () => {
  let repository: PrismaComplianceRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaComplianceRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaComplianceRepository>(PrismaComplianceRepository);
  });

  describe('findAll', () => {
    it('should return compliance requests', async () => {
      const rows = [
        {
          id: 'cr-1', type: 'access', requesterId: 'g-1', requesterEmail: 'a@tiloo.app',
          status: 'pending', motif: null, identityVerified: false,
          executedAt: null, proofOfExecution: null, createdAt: new Date(), updatedAt: new Date(),
        },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAll({});

      expect(result).toHaveLength(1);
      expect(result[0].type).toBe('access');
    });

    it('should filter by type and status', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await repository.findAll({ type: 'erasure', status: 'completed' });

      const call = mockPrismaService.$queryRaw.mock.calls[0][0] as { query: string };
      expect(call.query).toContain('type');
      expect(call.query).toContain('status');
    });
  });

  describe('findById', () => {
    it('should return a request when found', async () => {
      const row = {
        id: 'cr-1', type: 'access', requesterId: 'g-1', requesterEmail: 'a@tiloo.app',
        status: 'pending', motif: null, identityVerified: false,
        executedAt: null, proofOfExecution: null, createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.findById('cr-1');

      expect(result?.id).toBe('cr-1');
    });

    it('should return null when not found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a compliance request', async () => {
      const input = { type: 'export', requesterId: 'g-1', requesterEmail: 'a@tiloo.app', motif: 'RGPD' } as const;
      const row = {
        id: 'cr-new', type: 'export', requesterId: 'g-1', requesterEmail: 'a@tiloo.app',
        status: 'pending', motif: 'RGPD', identityVerified: false,
        executedAt: null, proofOfExecution: null, createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.create(input);

      expect(result.id).toBe('cr-new');
      expect(result.status).toBe('pending');
    });
  });

  describe('update', () => {
    it('should update and return a request', async () => {
      const row = {
        id: 'cr-1', type: 'access', requesterId: 'g-1', requesterEmail: 'a@tiloo.app',
        status: 'completed', motif: null, identityVerified: true,
        executedAt: new Date(), proofOfExecution: 'proof', createdAt: new Date(), updatedAt: new Date(),
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.update('cr-1', { status: 'completed', identityVerified: true });

      expect(result.status).toBe('completed');
      expect(result.identityVerified).toBe(true);
    });
  });

  describe('findRetentionPolicies', () => {
    it('should return retention policies', async () => {
      const rows = [
        { dataType: 'child_data', durationDays: 365, lastPurgeAt: null },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findRetentionPolicies();

      expect(result).toHaveLength(1);
      expect(result[0].dataType).toBe('child_data');
    });
  });

  describe('findTermsVersions', () => {
    it('should return terms versions', async () => {
      const rows = [
        { id: 'tv-1', type: 'cgu', version: '1.0', content: '...', effectiveFrom: new Date() },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findTermsVersions();

      expect(result).toHaveLength(1);
      expect(result[0].type).toBe('cgu');
    });
  });

  describe('findAcceptanceProofs', () => {
    it('should return proofs for a version', async () => {
      const rows = [
        { id: 'ap-1', userId: 'g-1', termsVersionId: 'tv-1', acceptedAt: new Date() },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findAcceptanceProofs('tv-1');

      expect(result).toHaveLength(1);
    });

    it('should return all proofs when no version', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      const result = await repository.findAcceptanceProofs();

      expect(result).toEqual([]);
    });
  });

  describe('findIncidents', () => {
    it('should return incidents', async () => {
      const rows = [
        { id: 'inc-1', title: 'Incident', description: 'D', severity: 'high', status: 'ouvert', reportedAt: new Date(), resolvedAt: null },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findIncidents();

      expect(result).toHaveLength(1);
      expect(result[0].severity).toBe('high');
    });
  });

  describe('findProviders', () => {
    it('should return providers', async () => {
      const rows = [
        { id: 'p-1', name: 'AWS', hostingCountry: 'UE', service: 'hosting' },
      ];
      mockPrismaService.$queryRaw.mockResolvedValue(rows);

      const result = await repository.findProviders();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('AWS');
    });
  });

  describe('createIncident', () => {
    it('should create and return an incident', async () => {
      const input = { title: 'Incident', description: 'D', severity: 'critical' } as const;
      const row = {
        id: 'inc-new', title: 'Incident', description: 'D', severity: 'critical', status: 'ouvert',
        reportedAt: new Date(), resolvedAt: null,
      };
      mockPrismaService.$queryRaw.mockResolvedValue([row]);

      const result = await repository.createIncident(input);

      expect(result.id).toBe('inc-new');
      expect(result.status).toBe('ouvert');
    });
  });
});
