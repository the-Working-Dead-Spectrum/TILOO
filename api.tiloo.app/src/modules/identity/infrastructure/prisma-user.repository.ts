import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  UserRepository,
  User,
  CreateUserInput,
  UpdateUserInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    // NOTE: The Prisma Guardian model does not have a firebaseUid field
    // (schema.prisma cannot be modified in this sub-PR). This lookup
    // cannot be resolved at the Prisma level and always returns null.
    // The caller (AuthService.syncFirebase) falls back to findByEmail.
    return null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.guardian.findUnique({ where: { email } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.guardian.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateUserInput): Promise<User> {
    let familyId = data.familyId;
    if (!familyId) {
      // Guardian.familyId is required in the Prisma schema but optional
      // in CreateUserInput. Auto-create a family to satisfy the constraint.
      const family = await this.prisma.family.create({ data: {} });
      familyId = family.id;
    }

    // Guardian.passwordHash is required in Prisma but not in CreateUserInput
    // (Firebase handles authentication). Use a placeholder.
    const record = await this.prisma.guardian.create({
      data: {
        email: data.email,
        passwordHash: '',
        familyId,
      },
    });
    return this.mapToDomain(record);
  }

  async createWithFamily(data: CreateUserInput): Promise<User> {
    return this.prisma.$transaction(async (tx) => {
      const family = await tx.family.create({ data: {} });
      const record = await tx.guardian.create({
        data: {
          email: data.email,
          passwordHash: '',
          familyId: family.id,
        },
      });
      return this.mapToDomain(record);
    });
  }

  async linkFirebaseUid(id: string, firebaseUid: string): Promise<User> {
    // NOTE: Guardian has no firebaseUid field in the Prisma schema, so
    // there is nothing to update. Fetch and return the existing record.
    const record = await this.prisma.guardian.findUnique({ where: { id } });
    if (!record) {
      throw new Error(`User with id ${id} not found`);
    }
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateUserInput }): Promise<User> {
    const updateData: Record<string, any> = {};
    if (args.data.email !== undefined) updateData.email = args.data.email;
    if (args.data.status !== undefined) updateData.isActive = args.data.status === 'active';
    if (args.data.mfaEnabled !== undefined) updateData.mfaEnabled = args.data.mfaEnabled;
    if (args.data.mfaSecret !== undefined) updateData.mfaSecret = args.data.mfaSecret;

    const record = await this.prisma.guardian.update({
      where: { id: args.where.id },
      data: updateData,
    });
    return this.mapToDomain(record);
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    // No-op: failed-attempt tracking is not implemented in the Prisma schema.
    // Preserved as no-op for backward compatibility with the interface.
  }

  async resetFailedAttempts(id: string): Promise<void> {
    // No-op: failed-attempt tracking is not implemented in the Prisma schema.
    // Preserved as no-op for backward compatibility with the interface.
  }

  private mapToDomain(record: any): User {
    return {
      id: record.id,
      firebaseUid: '', // not present in Prisma Guardian schema (Firebase handles auth)
      email: record.email,
      emailVerified: false, // not present in Prisma Guardian schema
      phoneNumber: undefined,
      displayName: undefined,
      photoUrl: undefined,
      status: record.isActive ? 'active' : 'suspended',
      mfaEnabled: record.mfaEnabled,
      mfaSecret: record.mfaSecret ?? undefined,
      mfaType: undefined, // not present in Prisma Guardian schema
      familyId: record.familyId,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      deletedAt: undefined, // not present in Prisma Guardian schema
    };
  }
}
