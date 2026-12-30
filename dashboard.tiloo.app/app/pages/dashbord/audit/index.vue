<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Audit et sécurité</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Journal d'audit immuable des actions administratives.
          </p>
        </div>
      </div>
    </header>

    <!-- Filtres -->
    <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm mb-gutter-lg">
      <h2 class="font-title text-title-md text-ink mb-gutter-md">Filtres</h2>
      <form @submit.prevent="applyFilters" class="grid grid-cols-1 md:grid-cols-4 gap-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <label class="font-label text-label-sm text-ink">Auteur</label>
          <input
            v-model="filters.auteur"
            type="text"
            placeholder="Email de l'admin"
            class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
          />
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <label class="font-label text-label-sm text-ink">Action</label>
          <input
            v-model="filters.action"
            type="text"
            placeholder="Ex: suspension, publication"
            class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
          />
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <label class="font-label text-label-sm text-ink">Cible</label>
          <input
            v-model="filters.cible"
            type="text"
            placeholder="Ex: famille-123"
            class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
          />
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <label class="font-label text-label-sm text-ink">Période</label>
          <div class="flex gap-gutter-sm">
            <input
              v-model="filters.dateFrom"
              type="date"
              class="w-1/2 min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
            />
            <input
              v-model="filters.dateTo"
              type="date"
              class="w-1/2 min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
            />
          </div>
        </div>
        <div class="flex items-end">
          <button
            type="submit"
            class="px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors"
          >
            Appliquer
          </button>
          <button
            @click="resetFilters"
            class="ml-gutter-sm px-gutter-md py-gutter-sm rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
          >
            Réinitialiser
          </button>
        </div>
      </form>
    </article>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <LoadingSkeleton variant="rows" :count="5" />
    </div>

    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <div v-else>
      <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-ink mb-gutter-md">Journal d'audit</h2>
        <p class="font-body text-body-md text-muted-text mb-gutter-md">
          Ce journal est non modifiable. Même le super administrateur ne peut pas supprimer ou modifier les événements.
          {{ filteredLogs.length }} entrée{{ filteredLogs.length > 1 ? 's' : '' }} affichée{{ filteredLogs.length > 1 ? 's' : '' }}.
        </p>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-border">
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Action</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Auteur</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Cible</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">Date</th>
                <th class="pb-gutter-md font-label text-label-sm text-muted-text">IP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log of filteredLogs" :key="log.id" class="border-b border-border/60">
                <td data-label="Action" class="py-gutter-sm font-body text-body-md text-ink">{{ log.action }}</td>
                <td data-label="Auteur" class="py-gutter-sm font-body text-body-md text-muted-text">{{ log.auteurEmail }}</td>
                <td data-label="Cible" class="py-gutter-sm font-body text-body-md text-muted-text">{{ log.cible }}</td>
                <td data-label="Date" class="py-gutter-sm font-body text-body-md text-muted-text">{{ new Date(log.createdAt).toLocaleString('fr-FR') }}</td>
                <td data-label="IP" class="py-gutter-sm font-body text-body-md text-muted-text">{{ log.ip || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { dashboardApi } from '~/utils/api';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

const logs = ref([]);
const filteredLogs = ref([]);
const loading = ref(false);
const error = ref<string | null>(null);
const filters = ref({
  auteur: '',
  action: '',
  cible: '',
  dateFrom: '',
  dateTo: '',
});

onMounted(async () => {
  loading.value = true;
  try {
    const data = await dashboardApi.getAuditLogsFiltered(filters.value);
    logs.value = data;
    filteredLogs.value = data;
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
});

async function applyFilters() {
  loading.value = true;
  try {
    const data = await dashboardApi.getAuditLogsFiltered(filters.value);
    logs.value = data;
    filteredLogs.value = data;
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  filters.value = { auteur: '', action: '', cible: '', dateFrom: '', dateTo: '' };
  filteredLogs.value = logs.value;
}
</script>