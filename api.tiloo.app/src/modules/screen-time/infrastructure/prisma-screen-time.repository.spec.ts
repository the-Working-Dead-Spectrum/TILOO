import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaTimeGrantRepository, PrismaUsageSessionRepository } from './prisma-screen-time.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaTimeGrant = {
  findMany: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  deleteMany: vi.fn(),
};

const mockPrismaUsageSession = {
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaChild = { findFirst: vi.fn() };
const mockPrismaDevice = { findFirst: vi.fn() };

const mockPrismaService = {
  timeGrant: mockPrismaTimeGrant,
  usageSession: mockPrismaUsageSession,
  child: mockPrismaChild,
  device: mockPrismaDevice,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaTimeGrantRepository', () => {
  let repository: PrismaTimeGrantRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaChild.findFirst.mockResolvedValue({ id: 'child-1' });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaTimeGrantRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaTimeGrantRepository>(PrismaTimeGrantRepository);
  });

  describe('findByChild', () => {
    it('should return time grants for a child', async () => {
      const records = [
        { id: 'grant-1', childId: 'child-1', grantedBy: 'guardian-1', minutes: 60, expiresAt: new Date('2026-01-02'), isUsed: false, createdAt: new Date('2026-01-01') },
        { id: 'grant-2', childId: 'child-1', grantedBy: 'guardian-1', minutes: 30, expiresAt: new Date('2026-01-03'), isUsed: true, createdAt: new Date('2026-01-01') },
      ];
      mockPrismaTimeGrant.findMany.mockResolvedValue(records);

      const result = await repository.findByChild('child-1', 'fam-1');

      expect(mockPrismaTimeGrant.findMany).toHaveBeenCalledWith({
        where: { childId: 'child-1', child: { familyId: 'fam-1' } },
      });
      expect(result).toHaveLength(2);
      expect(result[0].minutes).toBe(60);
      expect(result[1].isUsed).toBe(true);
    });

    it('should return an empty array when no grants', async () => {
      mockPrismaTimeGrant.findMany.mockResolvedValue([]);

      const result = await repository.findByChild('child-empty', 'fam-1');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a time grant', async () => {
      const input = { childId: 'child-1', grantedBy: 'guardian-1', minutes: 45, expiresAt: new Date('2026-01-02') };
      const created = { id: 'grant-new', childId: 'child-1', grantedBy: 'guardian-1', minutes: 45, expiresAt: new Date('2026-01-02'), isUsed: false, createdAt: new Date('2026-01-01') };
      mockPrismaTimeGrant.create.mockResolvedValue(created);

      const result = await repository.create(input, 'fam-1');

      expect(mockPrismaTimeGrant.create).toHaveBeenCalledWith({
        data: { childId: 'child-1', grantedBy: 'guardian-1', minutes: 45, expiresAt: new Date('2026-01-02') },
      });
      expect(result.id).toBe('grant-new');
      expect(result.minutes).toBe(45);
    });
  });

  describe('update', () => {
    it('should update and return a time grant', async () => {
      const updated = { id: 'grant-1', childId: 'child-1', grantedBy: 'guardian-1', minutes: 90, expiresAt: new Date('2026-01-03'), isUsed: true, createdAt: new Date('2026-01-01') };
      mockPrismaTimeGrant.updateMany.mockResolvedValue({ count: 1 });
      mockPrismaTimeGrant.findUniqueOrThrow.mockResolvedValue(updated);

      const result = await repository.update('grant-1', {
        minutes: 90,
        isUsed: true,
      }, 'fam-1');

      expect(mockPrismaTimeGrant.updateMany).toHaveBeenCalledWith({
        where: { id: 'grant-1', child: { familyId: 'fam-1' } },
        data: { minutes: 90, expiresAt: undefined, isUsed: true },
      });
      expect(result.minutes).toBe(90);
      expect(result.isUsed).toBe(true);
    });
  });

  describe('delete', () => {
    it('should delete a time grant', async () => {
      mockPrismaTimeGrant.deleteMany.mockResolvedValue({ count: 1 });

      await repository.delete('grant-1', 'fam-1');

      expect(mockPrismaTimeGrant.deleteMany).toHaveBeenCalledWith({
        where: { id: 'grant-1', child: { familyId: 'fam-1' } },
      });
    });
  });
});

describe('PrismaUsageSessionRepository', () => {
  let repository: PrismaUsageSessionRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaChild.findFirst.mockResolvedValue({ id: 'child-1' });
    mockPrismaDevice.findFirst.mockResolvedValue({ id: 'device-1' });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaUsageSessionRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaUsageSessionRepository>(PrismaUsageSessionRepository);
  });

  describe('findByChild', () => {
    it('should return usage sessions for a child', async () => {
      const records = [
        { id: 'session-1', childId: 'child-1', deviceId: 'device-1', appName: 'App A', startAt: new Date(), endAt: null, duration: 120, createdAt: new Date() },
        { id: 'session-2', childId: 'child-1', deviceId: 'device-2', appName: null, startAt: new Date(), endAt: null, duration: 60, createdAt: new Date() },
      ];
      mockPrismaUsageSession.findMany.mockResolvedValue(records);

      const result = await repository.findByChild('child-1', 'fam-1');

      expect(mockPrismaUsageSession.findMany).toHaveBeenCalledWith({
        where: { childId: 'child-1', child: { familyId: 'fam-1' } },
      });
      expect(result).toHaveLength(2);
      expect(result[0].appName).toBe('App A');
      expect(result[1].appName).toBeUndefined();
      expect(result[1].endAt).toBeUndefined();
    });

    it('should return an empty array when no sessions', async () => {
      mockPrismaUsageSession.findMany.mockResolvedValue([]);

      const result = await repository.findByChild('child-empty', 'fam-1');

      expect(result).toEqual([]);
    });
  });

  describe('findByDevice', () => {
    it('should return usage sessions for a device', async () => {
      const records = [
        { id: 'session-1', childId: 'child-1', deviceId: 'device-1', appName: 'App A', startAt: new Date(), endAt: null, duration: 120, createdAt: new Date() },
      ];
      mockPrismaUsageSession.findMany.mockResolvedValue(records);

      const result = await repository.findByDevice('device-1', 'fam-1');

      expect(mockPrismaUsageSession.findMany).toHaveBeenCalledWith({
        where: { deviceId: 'device-1', device: { familyId: 'fam-1' }, child: { familyId: 'fam-1' } },
      });
      expect(result).toHaveLength(1);
    });

    it('should return an empty array when no sessions', async () => {
      mockPrismaUsageSession.findMany.mockResolvedValue([]);

      const result = await repository.findByDevice('device-empty', 'fam-1');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a usage session', async () => {
      const input = { childId: 'child-1', deviceId: 'device-1', appName: 'App B', startAt: new Date('2026-01-01T10:00:00Z'), endAt: new Date('2026-01-01T11:00:00Z'), duration: 60 };
      const created = { id: 'session-new', childId: 'child-1', deviceId: 'device-1', appName: 'App B', startAt: new Date('2026-01-01T10:00:00Z'), endAt: new Date('2026-01-01T11:00:00Z'), duration: 60, createdAt: new Date() };
      mockPrismaUsageSession.create.mockResolvedValue(created);

      const result = await repository.create(input, 'fam-1');

      expect(mockPrismaUsageSession.create).toHaveBeenCalledWith({
        data: { childId: 'child-1', deviceId: 'device-1', appName: 'App B', startAt: new Date('2026-01-01T10:00:00Z'), endAt: new Date('2026-01-01T11:00:00Z'), duration: 60 },
      });
      expect(result.id).toBe('session-new');
      expect(result.duration).toBe(60);
    });
  });

  describe('update', () => {
    it('should update and return a usage session', async () => {
      const updated = { id: 'session-1', childId: 'child-1', deviceId: 'device-1', appName: 'App A', startAt: new Date(), endAt: new Date('2026-01-01T11:30:00Z'), duration: 90, createdAt: new Date() };
      mockPrismaUsageSession.update.mockResolvedValue(updated);

      const result = await repository.update({
        where: { id: 'session-1' },
        data: { endAt: new Date('2026-01-01T11:30:00Z'), duration: 90 },
      });

      expect(mockPrismaUsageSession.update).toHaveBeenCalledWith({
        where: { id: 'session-1' },
        data: { endAt: new Date('2026-01-01T11:30:00Z'), duration: 90 },
      });
      expect(result.duration).toBe(90);
    });
  });
});
