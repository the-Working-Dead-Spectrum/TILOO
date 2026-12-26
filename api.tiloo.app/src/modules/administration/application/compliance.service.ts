import { Injectable, Inject } from '@nestjs/common';
import type {
  ComplianceRequestRepository,
  ComplianceRequest,
  ComplianceRequestFilter,
  CreateComplianceRequestInput,
  UpdateComplianceRequestInput,
  ComplianceRepository,
  RetentionPolicy,
  TermsVersion,
  AcceptanceProof,
  Incident,
  Provider,
  CreateIncidentInput,
} from '../domain/interfaces.js';
import { AdminNotFoundException } from '../domain/exceptions.js';

@Injectable()
export class ComplianceService {
  constructor(
    @Inject('ComplianceRequestRepository')
    private readonly complianceRepository: ComplianceRequestRepository & ComplianceRepository,
  ) {}

  async listRequests(filters: ComplianceRequestFilter): Promise<ComplianceRequest[]> {
    return this.complianceRepository.findAll(filters);
  }

  async getRequest(id: string): Promise<ComplianceRequest> {
    const request = await this.complianceRepository.findById(id);
    if (!request) {
      throw new AdminNotFoundException('Demande de conformit\u00e9', id);
    }
    return request;
  }

  async createRequest(data: CreateComplianceRequestInput): Promise<ComplianceRequest> {
    return this.complianceRepository.create(data);
  }

  async updateRequest(id: string, data: UpdateComplianceRequestInput): Promise<ComplianceRequest> {
    const existing = await this.complianceRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Demande de conformit\u00e9', id);
    }
    return this.complianceRepository.update(id, data);
  }

  async verifyIdentity(id: string, _document: string): Promise<ComplianceRequest> {
    const existing = await this.complianceRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Demande de conformit\u00e9', id);
    }
    return this.complianceRepository.update(id, { identityVerified: true });
  }

  async getRetentionPolicies(): Promise<RetentionPolicy[]> {
    return this.complianceRepository.findRetentionPolicies();
  }

  async getTermsVersions(): Promise<TermsVersion[]> {
    return this.complianceRepository.findTermsVersions();
  }

  async getAcceptanceProofs(versionId?: string): Promise<AcceptanceProof[]> {
    return this.complianceRepository.findAcceptanceProofs(versionId);
  }

  async getIncidents(): Promise<Incident[]> {
    return this.complianceRepository.findIncidents();
  }

  async createIncident(data: CreateIncidentInput): Promise<Incident> {
    return this.complianceRepository.createIncident(data);
  }

  async getProviders(): Promise<Provider[]> {
    return this.complianceRepository.findProviders();
  }
}
