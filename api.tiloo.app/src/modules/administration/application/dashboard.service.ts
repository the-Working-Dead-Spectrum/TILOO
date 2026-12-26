import { Injectable, Inject } from '@nestjs/common';
import type { AdminRepository, StatsResult } from '../domain/interfaces.js';

const MIN_FAMILIES_FOR_AGGREGATION = 10;

@Injectable()
export class DashboardService {
  constructor(
    @Inject('AdminRepository') private readonly adminRepository: AdminRepository,
  ) {}

  async getKPI(indicator: string): Promise<StatsResult> {
    const result = await this.adminRepository.countStats({
      indicator,
      minFamilies: MIN_FAMILIES_FOR_AGGREGATION,
    });

    if (result.masked) {
      return {
        value: 0,
        masked: true,
        periodeCalcul: result.periodeCalcul,
        dateDerniereActualisation: result.dateDerniereActualisation,
      };
    }

    return result;
  }

  async getAllKPIs(): Promise<StatsResult[]> {
    const indicators = [
      'total_families',
      'total_enfants',
      'total_appareils',
      'familles_actives_30j',
      'autorisations_retirees',
    ];

    const results = await Promise.all(
      indicators.map((ind) => this.getKPI(ind)),
    );
    return results;
  }
}
