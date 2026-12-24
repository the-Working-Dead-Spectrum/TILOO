import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { FamilyRepository, Family, UpdateFamilyInput } from '../domain/interfaces.js';

@Injectable()
export class FamilyService {
  constructor(
    @Inject('FamilyRepository') private readonly familyRepository: FamilyRepository,
  ) {}

  async getCurrent(guardianId: string): Promise<Family> {
    const family = await this.familyRepository.findByGuardian(guardianId);
    if (!family) {
      throw new NotFoundException('Family not found');
    }
    return family;
  }

  async update(id: string, data: UpdateFamilyInput): Promise<Family> {
    const existing = await this.familyRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Family not found');
    }
    return this.familyRepository.update({ where: { id }, data });
  }
}
