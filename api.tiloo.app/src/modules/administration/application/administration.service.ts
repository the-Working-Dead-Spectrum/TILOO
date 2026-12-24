import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { AdminRepository, Family, AdminFamilyFilter, AuditLogEntry, AdminAuditFilter } from '../domain/interfaces.js';

@Injectable()
export class AdministrationService {
  constructor(
    @Inject('AdminRepository') private readonly adminRepository: AdminRepository,
  ) {}

  async findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]> {
    return this.adminRepository.findAllFamilies(filters);
  }

  async suspendFamily(familyId: string): Promise<void> {
    const families = await this.adminRepository.findAllFamilies({});
    if (!families.find(f => f.id === familyId)) {
      throw new NotFoundException('Family not found');
    }
    await this.adminRepository.suspendFamily(familyId);
  }

  async findAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]> {
    return this.adminRepository.findAuditLogs(filters);
  }
}
