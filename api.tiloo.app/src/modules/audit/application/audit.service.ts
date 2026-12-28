import { Injectable, Inject } from '@nestjs/common';
import type { AuditRepository, AuditEntry, AuditFilter, CreateAuditEntryInput } from '../domain/interfaces.js';

@Injectable()
export class AuditService {
  constructor(
    @Inject('AuditRepository') private readonly auditRepository: AuditRepository,
  ) {}

  async findAll(filters: AuditFilter, familyId: string): Promise<AuditEntry[]> {
    return this.auditRepository.findAll(filters, familyId);
  }

  async create(data: CreateAuditEntryInput): Promise<AuditEntry> {
    return this.auditRepository.create(data);
  }

  async countByAction(action: string): Promise<number> {
    return this.auditRepository.countByAction(action);
  }
}
