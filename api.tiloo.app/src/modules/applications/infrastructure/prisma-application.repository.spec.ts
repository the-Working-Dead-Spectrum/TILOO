import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaAppRuleRepository, PrismaInstalledAppRepository } from './prisma-application.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaAppRule = {
  findMany: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  deleteMany: vi.fn(),
};

const mockPrismaInstalledApp = {
  findMany: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaPolicy = { findFirst: vi.fn() };
const mockPrismaDevice = { findFirst: vi.fn() };

const mockPrismaService = {
  appRule: mockPrismaAppRule,
  installedApp: mockPrismaInstalledApp,
  policy: mockPrismaPolicy,
  device: mockPrismaDevice,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaAppRuleRepository', () => {
  let repository: PrismaAppRuleRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockPrismaPolicy.findFirst.mockResolvedValue({ id: 'pol-1' });
    mockPrismaDevice.findFirst.mockResolvedValue({ id: 'device-1' });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAppRuleRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaAppRuleRepository>(PrismaAppRuleRepository);
  });

  describe('findByChild', () => {
    it('should return app rules for a child', async () => {
      const records = [
        { id: 'rule-1', policyId: 'pol-1', childId: 'child-1', appName: 'App A', packageName: 'com.app.a', state: 'BLOCKED', dailyLimit: 60, createdAt: new Date(), updatedAt: new Date() },
        { id: 'rule-2', policyId: 'pol-1', childId: 'child-1', appName: 'App B', packageName: null, state: 'ALLOWED', dailyLimit: null, createdAt: new Date(), updatedAt: new Date() },
      ];
      mockPrismaAppRule.findMany.mockResolvedValue(records);

      const result = await repository.findByChild('child-1', 'fam-1');

      expect(mockPrismaAppRule.findMany).toHaveBeenCalledWith({
        where: { childId: 'child-1', child: { familyId: 'fam-1' } },
      });
      expect(result).toHaveLength(2);
      expect(result[0].appName).toBe('App A');
      expect(result[1].packageName).toBeUndefined();
      expect(result[1].dailyLimit).toBeUndefined();
    });

    it('should return an empty array when no rules', async () => {
      mockPrismaAppRule.findMany.mockResolvedValue([]);

      const result = await repository.findByChild('child-empty', 'fam-1');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return an app rule', async () => {
      const input = { policyId: 'pol-1', childId: 'child-1', appName: 'Nouvelle App', state: 'ALLOWED', dailyLimit: 30 };
      const created = {
        id: 'rule-new',
        policyId: 'pol-1',
        childId: 'child-1',
        appName: 'Nouvelle App',
        packageName: null,
        state: 'ALLOWED',
        dailyLimit: 30,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaAppRule.create.mockResolvedValue(created);

      const result = await repository.create(input, 'fam-1');

      expect(mockPrismaPolicy.findFirst).toHaveBeenCalledWith({
        where: { id: 'pol-1', childId: 'child-1', familyId: 'fam-1' },
      });

      expect(mockPrismaAppRule.create).toHaveBeenCalledWith({
        data: {
          policyId: 'pol-1',
          childId: 'child-1',
          appName: 'Nouvelle App',
          packageName: null,
          state: 'ALLOWED',
          dailyLimit: 30,
        },
      });
      expect(result.id).toBe('rule-new');
      expect(result.appName).toBe('Nouvelle App');
    });
  });

  describe('update', () => {
    it('should update and return an app rule', async () => {
      const updated = {
        id: 'rule-1',
        policyId: 'pol-1',
        childId: 'child-1',
        appName: 'App Modifiée',
        packageName: 'com.app.mod',
        state: 'BLOCKED',
        dailyLimit: 120,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-03'),
      };
      mockPrismaAppRule.updateMany.mockResolvedValue({ count: 1 });
      mockPrismaAppRule.findUniqueOrThrow.mockResolvedValue(updated);

      const result = await repository.update('rule-1', {
        appName: 'App Modifiée',
        dailyLimit: 120,
      }, 'fam-1');

      expect(mockPrismaAppRule.updateMany).toHaveBeenCalledWith({
        where: { id: 'rule-1', child: { familyId: 'fam-1' } },
        data: { appName: 'App Modifiée', packageName: undefined, state: undefined, dailyLimit: 120 },
      });
      expect(result.appName).toBe('App Modifiée');
    });
  });

  describe('delete', () => {
    it('should delete an app rule', async () => {
      mockPrismaAppRule.deleteMany.mockResolvedValue({ count: 1 });

      await repository.delete('rule-1', 'fam-1');

      expect(mockPrismaAppRule.deleteMany).toHaveBeenCalledWith({
        where: { id: 'rule-1', child: { familyId: 'fam-1' } },
      });
    });
  });
});

describe('PrismaInstalledAppRepository', () => {
  let repository: PrismaInstalledAppRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaInstalledAppRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaInstalledAppRepository>(PrismaInstalledAppRepository);
  });

  describe('findByDevice', () => {
    it('should return installed apps for a device', async () => {
      const records = [
        { id: 'installed-1', deviceId: 'device-1', appName: 'App X', packageName: 'com.app.x', isLaunchable: true, firstSeenAt: new Date(), lastSeenAt: new Date() },
        { id: 'installed-2', deviceId: 'device-1', appName: 'App Y', packageName: 'com.app.y', isLaunchable: false, firstSeenAt: new Date(), lastSeenAt: new Date() },
      ];
      mockPrismaInstalledApp.findMany.mockResolvedValue(records);

      const result = await repository.findByDevice('device-1', 'fam-1');

      expect(mockPrismaInstalledApp.findMany).toHaveBeenCalledWith({
        where: { deviceId: 'device-1', device: { familyId: 'fam-1' } },
      });
      expect(result).toHaveLength(2);
      expect(result[0].appName).toBe('App X');
    });

    it('should return an empty array when no installed apps', async () => {
      mockPrismaInstalledApp.findMany.mockResolvedValue([]);

      const result = await repository.findByDevice('device-empty', 'fam-1');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return an installed app', async () => {
      const input = { deviceId: 'device-1', appName: 'Nouvelle App', packageName: 'com.app.new', isLaunchable: true };
      const created = {
        id: 'installed-new',
        deviceId: 'device-1',
        appName: 'Nouvelle App',
        packageName: 'com.app.new',
        isLaunchable: true,
        firstSeenAt: new Date('2026-01-01'),
        lastSeenAt: new Date('2026-01-01'),
      };
      mockPrismaInstalledApp.create.mockResolvedValue(created);

      const result = await repository.create(input, 'fam-1');

      expect(mockPrismaInstalledApp.create).toHaveBeenCalledWith({
        data: { deviceId: 'device-1', appName: 'Nouvelle App', packageName: 'com.app.new', isLaunchable: true, firstSeenAt: expect.any(Date), lastSeenAt: expect.any(Date) },
      });
      expect(result.id).toBe('installed-new');
      expect(result.appName).toBe('Nouvelle App');
    });
  });

  describe('upsert', () => {
    it('should update existing installed app when found', async () => {
      const existing = {
        id: 'installed-1',
        deviceId: 'device-1',
        appName: 'Ancienne App',
        packageName: 'com.app.old',
        isLaunchable: true,
        firstSeenAt: new Date('2026-01-01'),
        lastSeenAt: new Date('2026-01-01'),
      };
      const updated = {
        id: 'installed-1',
        deviceId: 'device-1',
        appName: 'Nouvelle App',
        packageName: 'com.app.new',
        isLaunchable: true,
        firstSeenAt: new Date('2026-01-01'),
        lastSeenAt: new Date('2026-01-02'),
      };
      mockPrismaInstalledApp.findFirst.mockResolvedValue(existing);
      mockPrismaInstalledApp.update.mockResolvedValue(updated);

      const result = await repository.upsert({
        deviceId: 'device-1',
        appName: 'Nouvelle App',
        packageName: 'com.app.new',
        isLaunchable: true,
      }, 'fam-1');

      expect(mockPrismaInstalledApp.findFirst).toHaveBeenCalledWith({
        where: {
          deviceId: 'device-1',
          packageName: 'com.app.new',
          device: { familyId: 'fam-1' },
        },
      });
      expect(mockPrismaInstalledApp.update).toHaveBeenCalledWith({
        where: { id: 'installed-1' },
        data: { appName: 'Nouvelle App', isLaunchable: true, lastSeenAt: expect.any(Date) },
      });
      expect(result.appName).toBe('Nouvelle App');
    });

    it('should create a new installed app when not found', async () => {
      mockPrismaInstalledApp.findFirst.mockResolvedValue(null);
      const created = {
        id: 'installed-new',
        deviceId: 'device-1',
        appName: 'Nouvelle App',
        packageName: 'com.app.new',
        isLaunchable: true,
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
      };
      mockPrismaInstalledApp.create.mockResolvedValue(created);

      const result = await repository.upsert({
        deviceId: 'device-1',
        appName: 'Nouvelle App',
        packageName: 'com.app.new',
        isLaunchable: true,
      }, 'fam-1');

      expect(mockPrismaInstalledApp.create).toHaveBeenCalledWith({
        data: { deviceId: 'device-1', appName: 'Nouvelle App', packageName: 'com.app.new', isLaunchable: true, firstSeenAt: expect.any(Date), lastSeenAt: expect.any(Date) },
      });
      expect(result.id).toBe('installed-new');
    });
  });
});
