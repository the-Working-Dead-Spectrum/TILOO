import { Injectable, Inject } from '@nestjs/common';
import type {
  SiteRepository,
  Site,
  SiteFilter,
  CreateSiteInput,
  UpdateSiteInput,
  SiteReport,
  SiteReportFilter,
} from '../domain/interfaces.js';
import { AdminNotFoundException } from '../domain/exceptions.js';

@Injectable()
export class SiteService {
  constructor(
    @Inject('SiteRepository') private readonly siteRepository: SiteRepository,
  ) {}

  async listSites(filters: SiteFilter): Promise<Site[]> {
    return this.siteRepository.findAll(filters);
  }

  async getSite(id: string): Promise<Site> {
    const site = await this.siteRepository.findById(id);
    if (!site) {
      throw new AdminNotFoundException('Site', id);
    }
    return site;
  }

  async createSite(data: CreateSiteInput): Promise<Site> {
    return this.siteRepository.create(data);
  }

  async updateSite(id: string, data: UpdateSiteInput): Promise<Site> {
    const existing = await this.siteRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Site', id);
    }
    return this.siteRepository.update(id, data);
  }

  async deleteSite(id: string): Promise<void> {
    const existing = await this.siteRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Site', id);
    }
    await this.siteRepository.delete(id);
  }

  async listReports(filters: SiteReportFilter): Promise<SiteReport[]> {
    return this.siteRepository.findReports(filters);
  }

  async processReport(
    reportId: string,
    status: 'traite' | 'rejete',
    userId: string,
  ): Promise<SiteReport> {
    return this.siteRepository.processReport(reportId, status, userId);
  }
}
