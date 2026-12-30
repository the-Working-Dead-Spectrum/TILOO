<script setup lang="ts">
import type { KpiDto } from '~/types/api';
import { useKpiFormat } from '~/composables/useKpiFormat';

const props = defineProps<{
  kpi: KpiDto;
}>();

const { formatValue, formatDate } = useKpiFormat();

const getIcon = (indicator: string): string => {
  switch (indicator) {
    case 'total_families': return 'people';
    case 'total_enfants': return 'child_care';
    case 'total_appareils': return 'devices';
    case 'familles_actives_30j': return 'trending_up';
    case 'autorisations_retirees': return 'remove_circle';
    default: return 'info';
  }
};

const getTitle = (indicator: string): string => {
  switch (indicator) {
    case 'total_families': return 'Familles';
    case 'total_enfants': return 'Enfants';
    case 'total_appareils': return 'Appareils';
    case 'familles_actives_30j': return 'Familles actives (30 j)';
    case 'autorisations_retirees': return 'Autorisations retirées';
    default: return indicator;
  }
};
</script>

<template>
  <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
    <div class="flex items-start justify-between mb-gutter-md">
      <div class="flex items-center gap-gutter-sm p-gutter-sm rounded-lg bg-surface-container-low">
        <span class="material-symbols-outlined text-brand-teal text-[24px]" aria-hidden="true">
          {{ getIcon(kpi.indicator) }}
        </span>
      </div>
      <div v-if="kpi.masked" class="flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-outline-variant text-on-surface-variant text-xs font-label">
        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">lock</span>
        <span>Seuil agrégation</span>
      </div>
    </div>

    <div class="flex items-baseline gap-gutter-sm">
      <span
        class="font-display text-headline-lg text-ink"
      >
        {{ formatValue(kpi) }}
      </span>
      <span v-if="kpi.masked" class="font-label text-label-sm text-brand-teal">
        Masqué
      </span>
    </div>

    <p class="font-label text-label-sm text-muted-text mt-gutter-xs">
      {{ getTitle(kpi.indicator) }}
    </p>

    <div class="mt-gutter-md pt-gutter-sm border-t border-border/40 flex items-center gap-gutter-sm">
      <span class="material-symbols-outlined text-[16px] text-muted-text" aria-hidden="true">update</span>
      <span class="font-label text-xs text-muted-text">
        {{ formatDate(kpi.dateDerniereActualisation) }}
      </span>
    </div>
  </article>
</template>