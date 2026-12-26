<template>
  <section class="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
    <KpiCard
      v-for="kpi of kpis"
      :key="kpi.indicator"
      :kpi="kpi"
      :unit="kpiUnit(kpi.indicator)"
    />
  </section>
</template>

<script setup lang="ts">
import type { KpiDto } from '~/types/api';
import { computed } from 'vue';
import KpiCard from '~/components/KpiCard.vue';

const props = defineProps<{
  kpis: KpiDto[];
}>();

const { kpis } = props;

const kpiUnit = (indicator: string): string | undefined => {
  const units: Record<string, string> = {
    total_families: 'familles',
    total_enfants: 'enfants',
    total_appareils: 'appareils',
    familles_actives_30j: 'familles',
    autorisations_retirees: 'autorisations'
  };
  return units[indicator];
};

const sortedKpis = computed(() => {
  const order = [
    'total_families',
    'total_enfants',
    'total_appareils',
    'familles_actives_30j',
    'autorisations_retirees'
  ];
  return [...kpis].sort((a, b) => order.indexOf(a.indicator) - order.indexOf(b.indicator));
});
</script>
