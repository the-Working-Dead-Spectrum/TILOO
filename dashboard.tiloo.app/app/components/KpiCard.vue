<template>
  <article
    class="w-full min-w-[200px] bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-sm"
    :class="{
      'border-primary/60': isCritical,
      'border-warning/60': isWarning && !isCritical
    }"
  >
    <div class="flex flex-col gap-gutter-sm">
      <!-- Badge de masquage (seuil < 10 familles) -->
      <span
        v-if="masked"
        class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-warning text-on-warning text-label-xs font-label"
      >
        <span class="material-symbols-outlined text-[12px]" aria-hidden="true">info</span>
        Données agrégées (seuil)
      </span>

      <!-- Valeur -->
      <div class="flex items-baseline gap-gutter-xs">
        <span class="font-display text-headline-lg text-on-surface">{{ value }}</span>
        <span v-if="unit" class="font-body text-body-md text-on-surface-variant">{{ unit }}</span>
      </div>

      <!-- Libellé -->
      <h3 class="font-title text-title-md text-on-surface">{{ label }}</h3>

      <!-- Période et date de mise à jour -->
      <div class="flex items-center gap-gutter-xs">
        <span class="material-symbols-outlined text-[14px] text-on-surface-variant" aria-hidden="true">schedule</span>
        <span class="font-label text-label-sm text-on-surface-variant">
          {{ periodeCalcul }}
        </span>
      </div>
      <div class="flex items-center gap-gutter-xs mt-gutter-xs">
        <span class="material-symbols-outlined text-[14px] text-on-surface-variant" aria-hidden="true">update</span>
        <span class="font-label text-label-sm text-on-surface-variant">
          {{ dateDerniereActualisation }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { KpiDto } from '~/types/api';
import { computed } from 'vue';

const props = defineProps<{
  kpi: KpiDto;
  unit?: string;
}>();

const { kpi, unit } = props;

const isCritical = computed(() => kpi.masked);
const isWarning = computed(() => kpi.value === 0 && !kpi.masked);

const value = computed(() => (kpi.masked ? '—' : kpi.value));
const label = computed(() => {
  const labels: Record<string, string> = {
    total_families: 'Familles',
    total_enfants: 'Enfants',
    total_appareils: 'Appareils',
    familles_actives_30j: 'Familles actives 30j',
    autorisations_retirees: 'Autorisations retirées'
  };
  return labels[kpi.indicator] ?? kpi.indicator;
});
const periodeCalcul = computed(() => kpi.periodeCalcul || '—');
const dateDerniereActualisation = computed(() =>
  kpi.dateDerniereActualisation ? new Date(kpi.dateDerniereActualisation).toLocaleDateString('fr-FR') : '—'
);
const masked = computed(() => kpi.masked);
</script>
