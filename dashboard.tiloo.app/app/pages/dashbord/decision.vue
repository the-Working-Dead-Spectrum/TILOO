<template>
  <div class="space-y-section">
    <header class="flex flex-col gap-gutter-lg rounded-lg border border-border bg-surface p-gutter-lg shadow-sm lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="mb-gutter-sm font-label text-xs uppercase tracking-[0.16em] text-brand-teal">Pilotage · Vue d’ensemble</p>
        <h1 class="font-headline text-[30px] leading-tight tracking-tight text-ink md:text-[34px]">
          La situation TILOO, en un regard
        </h1>
        <p class="mt-gutter-sm max-w-2xl font-body text-body-md leading-6 text-muted-text">
          Indicateurs globaux de la plateforme, présentés sous forme agrégée.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-gutter-md">
        <div v-if="lastUpdatedAt" class="min-w-36">
          <p class="font-label text-xs uppercase tracking-wide text-muted-text">Mis à jour</p>
          <p class="mt-1 font-label text-label-sm text-ink">{{ lastUpdatedAt }}</p>
        </div>
        <button
          @click="refreshKPIs"
          :disabled="dashboardStore.kpisLoading"
          class="flex min-h-11 items-center gap-gutter-sm rounded-md bg-brand-teal px-gutter-lg py-gutter-sm font-label text-label-sm text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
          Actualiser
        </button>
      </div>
    </header>

    <div class="flex items-start gap-gutter-sm rounded-lg border border-border/60 bg-brand-soft px-gutter-lg py-gutter-md">
      <span class="material-symbols-outlined mt-0.5 text-[20px] text-brand-teal" aria-hidden="true">shield</span>
      <p class="font-body text-sm leading-5 text-muted-text">
        Les indicateurs sont agrégés. Aucune donnée nominative d’enfant n’est affichée dans cette vue.
      </p>
    </div>

    <div v-if="dashboardStore.kpisError" role="alert" class="flex items-center gap-gutter-sm rounded-lg border border-error/20 bg-error-container p-gutter-md text-on-error-container">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
      <span class="font-body text-body-md">{{ dashboardStore.kpisError }}</span>
    </div>

    <section aria-labelledby="kpi-heading" class="!border-0 !bg-transparent !p-0 !shadow-none">
      <div class="mb-gutter-md flex flex-wrap items-end justify-between gap-gutter-sm">
        <div>
          <h2 id="kpi-heading" class="font-title text-title-md text-ink">Indicateurs clés</h2>
          <p class="mt-1 font-body text-sm text-muted-text">Vue consolidée de l’activité et des accès.</p>
        </div>
        <span class="font-label text-xs text-muted-text">5 indicateurs · seuil de confidentialité appliqué</span>
      </div>

      <div v-if="dashboardStore.kpis.length > 0" class="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          v-for="kpi of dashboardStore.kpis"
          :key="kpi.indicator"
          :kpi="kpi"
        />
      </div>

      <div
        v-else-if="dashboardStore.kpisLoading"
        role="status"
        aria-label="Chargement des indicateurs"
        class="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-5"
      >
        <article v-for="item in 5" :key="item" class="p-gutter-lg">
          <div class="flex items-center justify-between">
            <SkeletonBlock class="h-10 w-10 rounded-xl" />
            <SkeletonBlock class="h-5 w-24 rounded-full" />
          </div>
          <SkeletonBlock class="mt-gutter-xl h-9 w-28" />
          <SkeletonBlock class="mt-gutter-md h-4 w-32" />
        </article>
      </div>

      <div v-else class="rounded-lg border border-dashed border-border bg-surface px-gutter-xl py-gutter-xl text-center">
        <span class="material-symbols-outlined text-[40px] text-outline-variant" aria-hidden="true">monitoring</span>
        <h3 class="mt-gutter-sm font-title text-title-md text-ink">Aucun indicateur disponible</h3>
        <p class="mt-1 font-body text-sm text-muted-text">Les données pourront apparaître ici dès qu’elles seront disponibles.</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useDashboardStore } from '~/stores/dashboard';
import KpiCard from '~/components/dashboard/KpiCard.vue';
import SkeletonBlock from '~/components/ui/SkeletonBlock.vue';
import { useKpiFormat } from '~/composables/useKpiFormat';

const dashboardStore = useDashboardStore();
const { formatDate } = useKpiFormat();
const lastUpdatedAt = computed(() => {
  const latest = dashboardStore.kpis[0]?.dateDerniereActualisation;
  return latest ? formatDate(latest) : null;
});

onMounted(() => {
  void dashboardStore.fetchKPIs();
});

async function refreshKPIs() {
  await dashboardStore.fetchKPIs();
}
</script>