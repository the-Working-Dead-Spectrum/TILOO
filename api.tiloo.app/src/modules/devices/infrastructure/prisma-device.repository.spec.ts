import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaDeviceRepository } from './prisma-device.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaDevice = {
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
};

const mockPrismaService = {
  device: mockPrismaDevice,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaDeviceRepository', () => {
  let repository: PrismaDeviceRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaDeviceRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaDeviceRepository>(PrismaDeviceRepository);
  });

  describe('findById', () => {
    it('should return a device when found', async () => {
      const record = {
        id: 'device-1',
        familyId: 'fam-1',
        name: 'Tablette enfant',
        deviceToken: 'token-abc',
        isActive: true,
        lastSyncAt: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaDevice.findUnique.mockResolvedValue(record);

      const result = await repository.findById('device-1');

      expect(mockPrismaDevice.findUnique).toHaveBeenCalledWith({ where: { id: 'device-1' } });
      expect(result?.id).toBe('device-1');
      expect(result?.name).toBe('Tablette enfant');
      expect(result?.lastSyncAt).toBeUndefined();
    });

    it('should return null when not found', async () => {
      mockPrismaDevice.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('findByFamily', () => {
    it('should return all devices of a family', async () => {
      const records = [
        { id: 'device-1', familyId: 'fam-1', name: 'Tablette', deviceToken: 'tok1', isActive: true, lastSyncAt: null, createdAt: new Date(), updatedAt: new Date() },
        { id: 'device-2', familyId: 'fam-1', name: 'Téléphone', deviceToken: 'tok2', isActive: true, lastSyncAt: null, createdAt: new Date(), updatedAt: new Date() },
      ];
      mockPrismaDevice.findMany.mockResolvedValue(records);

      const result = await repository.findByFamily('fam-1');

      expect(mockPrismaDevice.findMany).toHaveBeenCalledWith({ where: { familyId: 'fam-1', isActive: true } });
      expect(result).toHaveLength(2);
    });

    it('should return an empty array when no devices', async () => {
      mockPrismaDevice.findMany.mockResolvedValue([]);

      const result = await repository.findByFamily('fam-empty');

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a device', async () => {
      const input = { familyId: 'fam-1', name: 'Nouvel appareil', deviceToken: 'token-xyz' };
      const created = {
        id: 'device-new',
        familyId: 'fam-1',
        name: 'Nouvel appareil',
        deviceToken: 'token-xyz',
        isActive: true,
        lastSyncAt: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaDevice.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaDevice.create).toHaveBeenCalledWith({
        data: { familyId: 'fam-1', name: 'Nouvel appareil', deviceToken: 'token-xyz' },
      });
      expect(result.id).toBe('device-new');
      expect(result.name).toBe('Nouvel appareil');
    });
  });

  describe('delete', () => {
    it('should deactivate a device and keep its history', async () => {
      mockPrismaDevice.updateMany.mockResolvedValue({ count: 1 });

      await repository.delete('device-1');

      expect(mockPrismaDevice.updateMany).toHaveBeenCalledWith({
        where: { id: 'device-1' },
        data: { isActive: false },
      });
    });
  });
});
