import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from '../application/dashboard.service.js';
import { KpiDto } from './dtos/administration.dto.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - tableau de bord et KPI')
@Controller('api/v1/admin/dashboard')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpis')
  @ApiOperation({ summary: 'Cartes KPI agr\u00e9gu\u00e9es' })
  @ApiResponse({ status: 200, type: [KpiDto] })
  @RequirePermission(ADMIN_PERMISSIONS.DASHBOARD_READ)
  async getKPIs(): Promise<KpiDto[]> {
    const results = await this.dashboardService.getAllKPIs();
    const indicators = [
      'total_families',
      'total_enfants',
      'total_appareils',
      'familles_actives_30j',
      'autorisations_retirees',
    ];
    return results.map((r, i) => ({
      indicator: indicators[i] ?? 'inconnu',
      value: r.value,
      masked: r.masked,
      periodeCalcul: r.periodeCalcul,
      dateDerniereActualisation: r.dateDerniereActualisation,
    }));
  }

  @Get('kpis/:indicator')
  @ApiOperation({ summary: 'KPI par indicateur' })
  @ApiResponse({ status: 200, type: KpiDto })
  @RequirePermission(ADMIN_PERMISSIONS.DASHBOARD_READ)
  async getKPI(@Param('indicator') indicator: string): Promise<KpiDto> {
    const result = await this.dashboardService.getKPI(indicator);
    return {
      indicator,
      value: result.value,
      masked: result.masked,
      periodeCalcul: result.periodeCalcul,
      dateDerniereActualisation: result.dateDerniereActualisation,
    };
  }
}
