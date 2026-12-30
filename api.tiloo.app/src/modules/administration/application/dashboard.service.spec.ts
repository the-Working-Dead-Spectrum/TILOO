import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardService } from './dashboard.service.js';
import type { AdminRepository, StatsIndicator, StatsResult } from '../domain/interfaces.js';

const indicators: StatsIndicator[] = [
  'total_families',
  'total_enfants',
  'total_appareils',
  'familles_actives_30j',
  'autorisations_retirees',
];

describe('DashboardService', () => {
  const countAllStats = vi.fn();
  const countStats = vi.fn();
  let service: DashboardService;

  beforeEach(() => {
    vi.clearAllMocks();
    const repository = { countAllStats, countStats } as unknown as AdminRepository;
    service = new DashboardService(repository);
  });

  it('loads all dashboard KPIs with one repository call in display order', async () => {
    const results = Object.fromEntries(
      indicators.map((indicator, index) => [
        indicator,
        {
          value: index,
          masked: false,
          periodeCalcul: '30 derniers jours',
          dateDerniereActualisation: new Date(0),
        } satisfies StatsResult,
      ]),
    ) as Record<StatsIndicator, StatsResult>;
    countAllStats.mockResolvedValue(results);

    const kpis = await service.getAllKPIs();

    expect(countAllStats).toHaveBeenCalledTimes(1);
    expect(countAllStats).toHaveBeenCalledWith(10);
    expect(countStats).not.toHaveBeenCalled();
    expect(kpis.map(({ value }) => value)).toEqual([0, 1, 2, 3, 4]);
  });
});
