import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaTeamRepository } from './prisma-team.repository.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';

const mockGuardian = {
  findMany: vi.fn(),
  findUnique: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
};
const mockUserAdminRole = {
  createMany: vi.fn(),
  deleteMany: vi.fn(),
};
const mockAdminRole = { findMany: vi.fn() };
const transaction = {
  guardian: mockGuardian,
  userAdminRole: mockUserAdminRole,
};
const mockPrismaService = {
  guardian: mockGuardian,
  userAdminRole: mockUserAdminRole,
  adminRole: mockAdminRole,
  $transaction: vi.fn((callback: (tx: typeof transaction) => unknown) => callback(transaction)),
  $connect: vi.fn(),
  $disconnect: vi.fn(),
} as unknown as PrismaService & {
  $transaction: ReturnType<typeof vi.fn>;
};

const memberRecord = {
  id: 'user-1',
  email: 'admin@tiloo.app',
  status: 'active',
  mfaEnabled: false,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  userAdminRoles: [{ role: { name: 'ADMIN' } }],
};

describe('PrismaTeamRepository', () => {
  let repository: PrismaTeamRepository;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaTeamRepository,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();
    repository = module.get<PrismaTeamRepository>(PrismaTeamRepository);
  });

  it('lists only users with admin-role assignments and maps roles from the join table', async () => {
    mockGuardian.findMany.mockResolvedValue([memberRecord]);

    const members = await repository.findAll({ isActive: true });

    expect(mockGuardian.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { userAdminRoles: { some: {} }, status: 'active' },
    }));
    expect(members[0]).toMatchObject({
      id: 'user-1',
      email: 'admin@tiloo.app',
      roles: ['ADMIN'],
      isActive: true,
    });
  });

  it('creates an administrator on users and assigns roles transactionally', async () => {
    mockAdminRole.findMany.mockResolvedValue([{ id: 'role-1', name: 'ADMIN' }]);
    mockGuardian.create.mockResolvedValue({ id: 'user-1' });
    mockGuardian.findUniqueOrThrow.mockResolvedValue(memberRecord);

    const member = await repository.create({ email: 'admin@tiloo.app', roles: ['ADMIN'] });

    expect(mockGuardian.create).toHaveBeenCalledWith({
      data: { email: 'admin@tiloo.app', emailVerified: false, status: 'active', accountType: 'admin' },
    });
    expect(mockUserAdminRole.createMany).toHaveBeenCalledWith({
      data: [{ userId: 'user-1', roleId: 'role-1' }],
    });
    expect(member.roles).toEqual(['ADMIN']);
  });

  it('rejects role names that are not configured in the database', async () => {
    mockAdminRole.findMany.mockResolvedValue([]);

    await expect(repository.create({ email: 'admin@tiloo.app', roles: ['ROOT'] }))
      .rejects.toThrow('Unknown admin role(s): ROOT');
    expect(mockGuardian.create).not.toHaveBeenCalled();
  });

});
