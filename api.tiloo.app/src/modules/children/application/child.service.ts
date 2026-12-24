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

  async getById(id: string): Promise<Child> {
    const child = await this.childRepository.findById(id);
    if (!child) {
      throw new NotFoundException('Child not found');
    }
    return child;
  }

  async create(data: CreateChildInput): Promise<Child> {
    return this.childRepository.create(data);
  }

  async update(id: string, data: UpdateChildInput): Promise<Child> {
    const existing = await this.childRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Child not found');
    }
    return this.childRepository.update({ where: { id }, data });
  }

  async remove(id: string): Promise<void> {
    const existing = await this.childRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Child not found');
    }
    await this.childRepository.delete(id);
  }
}
