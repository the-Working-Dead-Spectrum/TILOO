import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaAuthProviderRepository } from './prisma-auth-provider.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaAuthProvider = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  deleteMany: vi.fn(),
};

const mockPrismaService = {
  authProvider: mockPrismaAuthProvider,
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaAuthProviderRepository', () => {
  let repository: PrismaAuthProviderRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaAuthProviderRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaAuthProviderRepository>(PrismaAuthProviderRepository);
  });

  describe('findByUserId', () => {
    it('should return auth providers for a user', async () => {
      const records = [
        {
          id: 'ap-1',
          userId: 'user-1',
          provider: 'google.com',
          providerUid: 'google-123',
          email: 'a@b.com',
          linkedAt: new Date('2026-01-01'),
          createdAt: new Date('2026-01-01'),
        },
        {
          id: 'ap-2',
          userId: 'user-1',
          provider: 'password',
          providerUid: 'user-1',
          email: 'a@b.com',
          linkedAt: new Date('2026-01-02'),
          createdAt: new Date('2026-01-02'),
        },
      ];
      mockPrismaAuthProvider.findMany.mockResolvedValue(records);

      const result = await repository.findByUserId('user-1');

      expect(mockPrismaAuthProvider.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].provider).toBe('google.com');
      expect(result[0].userId).toBe('user-1');
      expect(result[0].linkedAt).toEqual(new Date('2026-01-01'));
    });

    it('should return an empty array when none', async () => {
      mockPrismaAuthProvider.findMany.mockResolvedValue([]);
      const result = await repository.findByUserId('user-empty');
      expect(result).toEqual([]);
    });
  });

  describe('findByProviderAndUid', () => {
    it('should return a provider when found', async () => {
      const record = {
        id: 'ap-1',
        userId: 'user-1',
        provider: 'google.com',
        providerUid: 'google-123',
        email: 'a@b.com',
        linkedAt: new Date('2026-01-01'),
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaAuthProvider.findFirst.mockResolvedValue(record);

      const result = await repository.findByProviderAndUid('google.com', 'google-123');

      expect(mockPrismaAuthProvider.findFirst).toHaveBeenCalledWith({
        where: { provider: 'google.com', providerUid: 'google-123' },
      });
      expect(result?.id).toBe('ap-1');
      expect(result?.provider).toBe('google.com');
      expect(result?.providerUid).toBe('google-123');
    });

    it('should return null when not found', async () => {
      mockPrismaAuthProvider.findFirst.mockResolvedValue(null);
      const result = await repository.findByProviderAndUid('google.com', 'unknown');
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return an auth provider', async () => {
      const input = { userId: 'user-1', provider: 'google.com' as const, providerUid: 'google-123', email: 'a@b.com' };
      const created = {
        id: 'ap-new',
        userId: 'user-1',
        provider: 'google.com',
        providerUid: 'google-123',
        email: 'a@b.com',
        linkedAt: new Date('2026-01-01'),
        createdAt: new Date('2026-01-01'),
      };
      mockPrismaAuthProvider.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaAuthProvider.create).toHaveBeenCalledWith({
        data: { userId: 'user-1', provider: 'google.com', providerUid: 'google-123', email: 'a@b.com' },
      });
      expect(result.id).toBe('ap-new');
    });
  });

  describe('remove', () => {
    it('should delete auth providers for a user and provider', async () => {
      mockPrismaAuthProvider.deleteMany.mockResolvedValue({ count: 1 });
      await repository.remove('user-1', 'google.com');
      expect(mockPrismaAuthProvider.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', provider: 'google.com' },
      });
    });
  });
});
