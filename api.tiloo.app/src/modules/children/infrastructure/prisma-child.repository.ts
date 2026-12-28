import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  ChildRepository,
  Child,
  CreateChildInput,
  UpdateChildInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaChildRepository implements ChildRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Child | null> {
    const record = await this.prisma.child.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByFamily(familyId: string): Promise<Child[]> {
    const records = await this.prisma.child.findMany({ where: { familyId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateChildInput): Promise<Child> {
    const record = await this.prisma.child.create({
      data: {
        familyId: data.familyId,
        pseudonym: data.pseudonym,
        avatar: data.avatar ?? null,
        ageBand: data.ageBand,
        language: data.language,
      },
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateChildInput }): Promise<Child> {
    const record = await this.prisma.child.update({
      where: { id: args.where.id },
      data: {
        pseudonym: args.data.pseudonym ?? undefined,
        avatar: args.data.avatar ?? undefined,
        ageBand: args.data.ageBand ?? undefined,
        language: args.data.language ?? undefined,
        isActive: args.data.isActive ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.child.delete({ where: { id } });
  }

  private mapToDomain(record: any): Child {
    return {
      id: record.id,
      familyId: record.familyId,
      pseudonym: record.pseudonym,
      avatar: record.avatar ?? undefined,
      ageBand: record.ageBand,
      language: record.language,
      profileCode: record.profileCode ?? undefined,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
