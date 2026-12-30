import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaUserRepository } from './prisma-user.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockPrismaGuardian = {
  findMany: vi.fn(),
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};

const mockPrismaFamily = {
  create: vi.fn(),
};

const mockPrismaTransaction = {
  guardian: {
    create: vi.fn(),
  },
  family: {
    create: vi.fn(),
  },
  $executeRaw: vi.fn(),
};

const mockPrismaService = {
  guardian: mockPrismaGuardian,
  family: mockPrismaFamily,
  $transaction: vi.fn(async (callback: any) => callback(mockPrismaTransaction)),
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService;

describe('PrismaUserRepository', () => {
  let repository: PrismaUserRepository;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaUserRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    repository = module.get<PrismaUserRepository>(PrismaUserRepository);
  });

  describe('findByFirebaseUid', () => {
    it('should return a user when found by firebaseUid', async () => {
      const record = {
        id: 'user-1',
        firebaseUid: 'firebase-uid-123',
        email: 'parent@example.com',
        passwordHash: 'hash',
        familyId: 'fam-1',
        isActive: true,
        status: 'active',
        emailVerified: true,
        mfaEnabled: false,
        mfaSecret: null,
        family: { isSuspended: false },
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaGuardian.findMany.mockResolvedValue([record]);

      const result = await repository.findByFirebaseUid('firebase-uid-123');

      expect(mockPrismaGuardian.findMany).toHaveBeenCalledWith({
        where: { OR: [{ firebaseUid: 'firebase-uid-123' }, { legacyFirebaseUid: 'firebase-uid-123' }] },
        include: { family: { select: { isSuspended: true } } },
        take: 2,
      });
      expect(result?.id).toBe('user-1');
      expect(result?.firebaseUid).toBe('firebase-uid-123');
      expect(result?.familySuspended).toBe(false);
    });

    it('returns the linked family suspension state', async () => {
      mockPrismaGuardian.findMany.mockResolvedValue([{
        id: 'user-1',
        legacyFirebaseUid: 'firebase-uid-123',
        email: 'parent@example.com',
        status: 'active',
        mfaEnabled: false,
        family: { isSuspended: true },
      }]);

      const result = await repository.findByFirebaseUid('firebase-uid-123');

      expect(result?.familySuspended).toBe(true);
      expect(result?.firebaseUid).toBe('firebase-uid-123');
    });

    it('should return null when not found by firebaseUid', async () => {
      mockPrismaGuardian.findMany.mockResolvedValue([]);

      const result = await repository.findByFirebaseUid('unknown-uid');

      expect(result).toBeNull();
    });

    it('should reject a Firebase UID linked through both columns to different users', async () => {
      mockPrismaGuardian.findMany.mockResolvedValue([{ id: 'user-1' }, { id: 'user-2' }]);

      await expect(repository.findByFirebaseUid('duplicate-uid'))
        .rejects.toThrow('Firebase UID is linked to multiple users');
    });
  });

  describe('findByEmail', () => {
    it('should return a user when found', async () => {
      const record = {
        id: 'user-1',
        email: 'parent@example.com',
        passwordHash: 'hash',
        familyId: 'fam-1',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaGuardian.findFirst.mockResolvedValue(record);

      const result = await repository.findByEmail('parent@example.com');

      expect(mockPrismaGuardian.findFirst).toHaveBeenCalledWith({ where: { email: 'parent@example.com' } });
      expect(result?.id).toBe('user-1');
      expect(result?.email).toBe('parent@example.com');
      expect(result?.status).toBe('active');
      expect(result?.familyId).toBe('fam-1');
      expect(result?.firebaseUid).toBe('');
      expect(result?.emailVerified).toBe(false);
    });

    it('should return null when not found', async () => {
      mockPrismaGuardian.findFirst.mockResolvedValue(null);

      const result = await repository.findByEmail('unknown@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return a user when found', async () => {
      const record = {
        id: 'user-1',
        email: 'parent@example.com',
        passwordHash: 'hash',
        familyId: 'fam-1',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaGuardian.findUnique.mockResolvedValue(record);

      const result = await repository.findById('user-1');

      expect(mockPrismaGuardian.findUnique).toHaveBeenCalledWith({ where: { id: 'user-1' } });
      expect(result?.id).toBe('user-1');
    });

    it('should return null when not found', async () => {
      mockPrismaGuardian.findUnique.mockResolvedValue(null);

      const result = await repository.findById('unknown');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a user with familyId when provided', async () => {
      const input = { firebaseUid: 'fb-1', email: 'parent@example.com', emailVerified: false, familyId: 'fam-1' };
      const created = {
        id: 'user-new',
        email: 'parent@example.com',
        passwordHash: '',
        familyId: 'fam-1',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaTransaction.guardian.create.mockResolvedValue(created);

      const result = await repository.create(input);

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockPrismaTransaction.guardian.create).toHaveBeenCalledWith({
        data: {
          email: 'parent@example.com',
          firebaseUid: 'fb-1',
          legacyFirebaseUid: 'fb-1',
          emailVerified: false,
          familyId: 'fam-1',
          accountType: 'parent',
          status: 'active',
        },
      });
      expect(mockPrismaFamily.create).not.toHaveBeenCalled();
      expect(mockPrismaTransaction.family.create).not.toHaveBeenCalled();
      expect(result.id).toBe('user-new');
    });

    it('should auto-create a family when familyId is not provided', async () => {
      const input = { firebaseUid: 'fb-1', email: 'parent@example.com', emailVerified: false };
      const created = {
        id: 'user-new',
        email: 'parent@example.com',
        passwordHash: '',
        familyId: 'fam-auto',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaTransaction.family.create.mockImplementation(async ({ data }) => ({ id: data.id }));
      mockPrismaTransaction.guardian.create.mockImplementation(async ({ data }) => ({
        ...created,
        familyId: data.familyId,
      }));

      const result = await repository.create(input);

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockPrismaTransaction.family.create).toHaveBeenCalledWith({
        data: { id: expect.any(String) },
      });
      expect(mockPrismaTransaction.$executeRaw).toHaveBeenCalled();
      expect(mockPrismaTransaction.guardian.create).toHaveBeenCalledWith({
        data: {
          email: 'parent@example.com',
          firebaseUid: 'fb-1',
          legacyFirebaseUid: 'fb-1',
          emailVerified: false,
          familyId: expect.any(String),
          accountType: 'parent',
          status: 'active',
        },
      });
      expect(result.id).toBe('user-new');
      expect(result.familyId).toBe(mockPrismaTransaction.family.create.mock.calls[0][0].data.id);
    });
  });

  describe('createWithFamily', () => {
    it('should create family and guardian atomically in a transaction', async () => {
      const input = { firebaseUid: 'fb-1', email: 'parent@example.com', emailVerified: false };
      const created = {
        id: 'user-tx',
        email: 'parent@example.com',
        passwordHash: '',
        familyId: 'fam-tx',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      };
      mockPrismaTransaction.family.create.mockImplementation(async ({ data }) => ({ id: data.id }));
      mockPrismaTransaction.guardian.create.mockImplementation(async ({ data }) => ({
        ...created,
        familyId: data.familyId,
      }));

      const result = await repository.createWithFamily(input);

      expect(mockPrismaService.$transaction).toHaveBeenCalledTimes(1);
      expect(mockPrismaTransaction.family.create).toHaveBeenCalledWith({
        data: { id: expect.any(String) },
      });
      expect(mockPrismaTransaction.$executeRaw).toHaveBeenCalled();
      expect(mockPrismaTransaction.guardian.create).toHaveBeenCalledWith({
        data: {
          email: 'parent@example.com',
          firebaseUid: 'fb-1',
          legacyFirebaseUid: 'fb-1',
          emailVerified: false,
          familyId: expect.any(String),
          accountType: 'parent',
          status: 'active',
        },
      });
      expect(result.id).toBe('user-tx');
      expect(result.familyId).toBe(mockPrismaTransaction.family.create.mock.calls[0][0].data.id);
    });
  });

  describe('linkFirebaseUid', () => {
    it('should update the firebaseUid and return the user', async () => {
      const updated = {
        id: 'user-1',
        firebaseUid: 'new-firebase-uid',
        email: 'parent@example.com',
        passwordHash: 'hash',
        familyId: 'fam-1',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      mockPrismaGuardian.update.mockResolvedValue(updated);

      const result = await repository.linkFirebaseUid('user-1', 'new-firebase-uid');

      expect(mockPrismaGuardian.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { firebaseUid: 'new-firebase-uid', legacyFirebaseUid: 'new-firebase-uid' },
      });
      expect(result?.id).toBe('user-1');
      expect(result?.firebaseUid).toBe('new-firebase-uid');
    });

    it('should throw when user not found', async () => {
      mockPrismaGuardian.update.mockRejectedValue(new Error('Record not found'));

      await expect(repository.linkFirebaseUid('unknown', 'firebase-uid')).rejects.toThrow(
        'Record not found',
      );
    });
  });

  describe('update', () => {
    it('should update and return a user', async () => {
      const updated = {
        id: 'user-1',
        email: 'updated@example.com',
        passwordHash: 'hash',
        familyId: 'fam-1',
        isActive: true,
        status: 'active',
        emailVerified: false,
        mfaEnabled: true,
        mfaSecret: 'secret',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-03'),
      };
      mockPrismaGuardian.update.mockResolvedValue(updated);

      const result = await repository.update({
        where: { id: 'user-1' },
        data: { email: 'updated@example.com', mfaEnabled: true },
      });

      expect(mockPrismaGuardian.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          email: 'updated@example.com',
          mfaEnabled: true,
        },
      });
      expect(result.email).toBe('updated@example.com');
    });

    it('keeps both Firebase UID columns synchronized', async () => {
      mockPrismaGuardian.update.mockResolvedValue({
        id: 'user-1',
        firebaseUid: 'fb-updated',
        legacyFirebaseUid: 'fb-updated',
        email: 'parent@example.com',
        status: 'active',
        emailVerified: true,
        mfaEnabled: false,
      });

      await repository.update({
        where: { id: 'user-1' },
        data: { firebaseUid: 'fb-updated' },
      });

      expect(mockPrismaGuardian.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { firebaseUid: 'fb-updated', legacyFirebaseUid: 'fb-updated' },
      });
    });
  });

  describe('incrementFailedAttempts', () => {
    it('should be a no-op', async () => {
      await expect(repository.incrementFailedAttempts('user-1')).resolves.toBeUndefined();
      expect(mockPrismaGuardian.update).not.toHaveBeenCalled();
    });
  });

  describe('resetFailedAttempts', () => {
    it('should be a no-op', async () => {
      await expect(repository.resetFailedAttempts('user-1')).resolves.toBeUndefined();
      expect(mockPrismaGuardian.update).not.toHaveBeenCalled();
    });
  });
});
