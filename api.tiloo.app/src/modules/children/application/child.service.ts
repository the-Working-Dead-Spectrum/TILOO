import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { ChildRepository, Child, CreateChildInput, UpdateChildInput } from '../domain/interfaces.js';

@Injectable()
export class ChildService {
  constructor(
    @Inject('ChildRepository') private readonly childRepository: ChildRepository,
  ) {}

  async listByFamily(familyId: string): Promise<Child[]> {
    return this.childRepository.findByFamily(familyId);
  }

  async getById(id: string, familyId: string): Promise<Child> {
    const child = await this.childRepository.findById(id, familyId);
    if (!child) {
      throw new NotFoundException('Child not found');
    }
    return child;
  }

  async create(data: CreateChildInput): Promise<Child> {
    return this.childRepository.create(data);
  }

  async update(id: string, data: UpdateChildInput, familyId: string): Promise<Child> {
    const existing = await this.childRepository.findById(id, familyId);
    if (!existing) {
      throw new NotFoundException('Child not found');
    }
    return this.childRepository.update({ where: { id }, data }, familyId);
  }

  async remove(id: string, familyId: string): Promise<void> {
    const existing = await this.childRepository.findById(id, familyId);
    if (!existing) {
      throw new NotFoundException('Child not found');
    }
    await this.childRepository.delete(id, familyId);
  }
}
