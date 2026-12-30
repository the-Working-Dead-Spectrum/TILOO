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
  <article class="rounded-lg border border-border bg-surface p-gutter-xl">
    <span class="flex h-12 w-12 items-center justify-center rounded-sm bg-brand-soft text-brand-teal">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">{{ getIcon(kpi.indicator) }}</span>
    </span>
    <p class="mt-gutter-xl font-body text-body-md text-muted-text">{{ getTitle(kpi.indicator) }}</p>
    <p class="mt-gutter-xs font-headline text-headline-lg text-ink">{{ formatValue(kpi) }}</p>
    <p v-if="kpi.masked" class="mt-gutter-xs font-label text-label-xs text-brand-teal">Masqué (seuil de confidentialité)</p>
    <p class="mt-gutter-sm font-label text-label-xs text-muted-text">Mis à jour le {{ formatDate(kpi.dateDerniereActualisation) }}</p>
  </article>
</template>
