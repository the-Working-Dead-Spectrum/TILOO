<template>
  <div class="space-y-section">
    <!-- En-tête de page -->
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-on-surface">Vue Décision</h1>
          <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Indicateurs agrégés de l'état général de TILOO. Aucune donnée nominative d'enfant n'est affichée.
          </p>
        </div>

        <button
          @click="refreshKPIs"
          :disabled="dashboardStore.kpisLoading"
          class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg border border-primary text-primary font-label text-label-sm hover:bg-primary-container transition-colors"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
          Actualiser
        </button>
      </div>
    </header>

    <!-- État de chargement / erreur -->
    <div v-if="dashboardStore.kpisError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container flex items-center gap-gutter-sm">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
      <span class="font-body text-body-md">{{ dashboardStore.kpisError }}</span>
    </div>

    <!-- Grille KPI -->
    <div v-if="dashboardStore.kpis.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
      <KpiCard
        v-for="kpi of dashboardStore.kpis"
        :key="kpi.indicator"
        :kpi="kpi"
      />
    </div>

    <div v-else-if="dashboardStore.kpisLoading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
      <span class="ml-gutter-sm font-body text-body-md text-on-surface-variant">Chargement des indicateurs...</span>
    </div>

    <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
      <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">show_chart</span>
      <p class="mt-gutter-md font-body text-body-md text-on-surface-variant">
        Aucun indicateur disponible.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useDashboardStore } from '~/stores/dashboard';
import KpiCard from '~/components/dashboard/KpiCard.vue';

const dashboardStore = useDashboardStore();

onMounted(() => {
  void dashboardStore.fetchKPIs();
});

async function refreshKPIs() {
  await dashboardStore.fetchKPIs();
}
</script>
