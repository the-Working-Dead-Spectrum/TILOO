import type { KpiDto } from '~/types/api';

export function useKpiFormat() {
  const formatValue = (kpi: KpiDto): string => {
    if (kpi.masked) {
      return '—';
    }
    return kpi.value.toLocaleString('fr-FR');
  };

  const formatDate = (date: Date | string): string => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: 'healthy' | 'degraded' | 'down'): string => {
    switch (status) {
      case 'healthy': return 'success';
      case 'degraded': return 'warning';
      case 'down': return 'error';
    }
  };

  const getStatusLabel = (status: 'healthy' | 'degraded' | 'down'): string => {
    switch (status) {
      case 'healthy': return 'Opérationnel';
      case 'degraded': return 'Dégradé';
      case 'down': return 'Indisponible';
    }
  };

  return {
    formatValue,
    formatDate,
    getStatusColor,
    getStatusLabel
  };
}
