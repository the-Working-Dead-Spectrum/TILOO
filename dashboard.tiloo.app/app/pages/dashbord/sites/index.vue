<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Sites et applications</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Gestion des sites proposés, signalés et retirés.
          </p>
        </div>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <LoadingSkeleton variant="rows" :count="5" />
    </div>

    <div v-else>
      <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-ink mb-gutter-md">Sites</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-border">
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Nom</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">URL</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Tranche d'âge</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Statut</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Signalements</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="site of sites" :key="site.id" class="border-b border-border/60">
                <td data-label="Nom" class="py-gutter-sm font-body text-body-md text-ink">{{ site.name }}</td>
                <td data-label="URL" class="py-gutter-sm font-body text-body-md text-muted-text">{{ site.url }}</td>
                <td data-label="Tranche d'âge" class="py-gutter-sm font-body text-body-md text-muted-text">{{ site.ageBand }}</td>
                <td data-label="Statut" class="py-gutter-sm">
                  <span
                    :class="{
                      'bg-success-container text-on-success': site.status === 'propose',
                      'bg-warning-container text-on-warning': site.status === 'signale',
                      'bg-error-container text-on-error': site.status === 'retire'
                    }"
                    class="px-gutter-xs py-gutter-xs rounded-md text-xs font-label"
                  >
                    {{ site.status }}
                  </span>
                </td>
                <td data-label="Signalements" class="py-gutter-sm font-body text-body-md text-muted-text">{{ site.reportCount }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { dashboardApi } from '~/utils/api';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

const sites = ref([]);
const loading = ref(false);
const error = ref(null);

onMounted(async () => {
  loading.value = true;
  try {
    sites.value = await dashboardApi.getSites();
  } catch (e) {
    error.value = e?.message || 'Erreur';
  } finally {
    loading.value = false;
  }
});
</script>