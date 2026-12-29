import { Injectable, Inject } from '@nestjs/common';
import type {
  AdminRepository,
  Family,
  AdminFamilyFilter,
  AdminActor,
} from '../domain/interfaces.js';
import {
  FamilyNotFoundException,
  FamilyMotifRequiredException,
} from '../domain/exceptions.js';

@Injectable()
export class FamilyService {
  constructor(
    @Inject('AdminRepository') private readonly adminRepository: AdminRepository,
  ) {}

  async searchFamilies(filters: AdminFamilyFilter): Promise<Family[]> {
    return this.adminRepository.findAllFamilies(filters);
  }

  async getFamilyDetail(
    familyId: string,
    motif?: string,
  ): Promise<Family> {
    if (!motif || motif.trim().length === 0) {
      throw new FamilyMotifRequiredException();
    }

    const family = await this.adminRepository.findFamilyById(familyId);
    if (!family) {
      throw new FamilyNotFoundException('Famille', familyId);
    }

    const devices = await this.adminRepository.findDevicesByFamily(familyId);
    return {
      ...family,
      devices,
    };
  }

  async suspendFamily(
    familyId: string,
    motif: string,
    actor: AdminActor,
  ): Promise<void> {
    const family = await this.adminRepository.findFamilyById(familyId);
    if (!family) {
      throw new FamilyNotFoundException('Famille', familyId);
    }
    if (!motif || motif.trim().length === 0) {
      throw new FamilyMotifRequiredException();
    }
    await this.adminRepository.suspendFamily(familyId, motif, actor);
  }

  async reactivateFamily(
    familyId: string,
    motif: string,
    actor: AdminActor,
  ): Promise<void> {
    const family = await this.adminRepository.findFamilyById(familyId);
    if (!family) {
      throw new FamilyNotFoundException('Famille', familyId);
    }
    if (!motif || motif.trim().length === 0) {
      throw new FamilyMotifRequiredException();
    }
    await this.adminRepository.reactivateFamily(familyId, motif, actor);
  }

  async revokeDevice(
    deviceId: string,
    motif: string,
    actor: AdminActor,
  ): Promise<void> {
    if (!motif || motif.trim().length === 0) {
      throw new FamilyMotifRequiredException();
    }
    await this.adminRepository.revokeDevice(deviceId, motif, actor);
  }
}
