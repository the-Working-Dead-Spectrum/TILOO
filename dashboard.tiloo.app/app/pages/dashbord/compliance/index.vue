<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Conformité et RGPD</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Gestion des demandes d'accès, rectification, effacement et export.
          </p>
        </div>
      </div>
    </header>

    <LoadingSkeleton v-if="loading" variant="rows" :count="5" />

    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <div v-else>
      <div class="grid grid-cols-1 xl:grid-cols-4 gap-gutter-lg">
        <!-- Requests list -->
        <div class="xl:col-span-3">
          <article class="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm">
            <h2 class="font-title text-title-md text-ink mb-gutter-md">Demandes de conformité</h2>

            <div v-if="requests.length === 0" class="py-gutter-xl text-center">
              <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">description_outlined</span>
              <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucune demande trouvée.</p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-border">
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Type</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Demandeur</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Statut</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Identité vérifiée</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Créé le</th>
                    <th class="pb-gutter-md font-label text-label-sm text-muted-text">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="req of requests" :key="req.id" class="border-b border-border/60 hover:bg-surface-container-low transition-colors">
                    <td data-label="Type" class="py-gutter-sm font-body text-body-md text-ink">{{ req.type }}</td>
                    <td data-label="Demandeur" class="py-gutter-sm font-body text-body-md text-muted-text">{{ req.requesterEmail }}</td>
                    <td data-label="Statut" class="py-gutter-sm">
                      <span
                        :class="{
                          'bg-success text-on-success': req.status === 'completed',
                          'bg-warning text-on-warning': req.status === 'in_progress',
                          'bg-outline-variant text-muted-text': req.status === 'pending'
                        }"
                        class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                      >
                        {{ req.status }}
                      </span>
                    </td>
                    <td data-label="Identité vérifiée" class="py-gutter-sm font-body text-body-md text-muted-text">
                      {{ req.identityVerified ? 'Oui' : 'Non' }}
                    </td>
                    <td data-label="Créé le" class="py-gutter-sm font-body text-body-md text-muted-text">
                      {{ new Date(req.createdAt).toLocaleDateString('fr-FR') }}
                    </td>
                    <td data-label="Actions" class="py-gutter-sm">
                      <button
                        @click="openRequestDetail(req.id)"
                        class="px-gutter-sm py-gutter-xs rounded-lg border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
                      >
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>

        <!-- Request detail -->
        <div v-if="selectedRequest" class="xl:col-span-1">
          <article class="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm sticky top-gutter-lg">
            <h2 class="font-title text-title-md text-ink mb-gutter-md">Détail de la demande</h2>
            <div class="space-y-gutter-md">
              <div>
                <p class="font-label text-label-sm text-muted-text">Type</p>
                <p class="font-body text-body-md text-ink">{{ selectedRequest.type }}</p>
              </div>
              <div>
                <p class="font-label text-label-sm text-muted-text">Demandeur</p>
                <p class="font-body text-body-md text-ink">{{ selectedRequest.requesterEmail }}</p>
              </div>
              <div>
                <p class="font-label text-label-sm text-muted-text">Statut</p>
                <span
                  :class="{
                    'text-success': selectedRequest.status === 'completed',
                    'text-warning': selectedRequest.status === 'in_progress',
                    'text-muted-text': selectedRequest.status === 'pending'
                  }"
                  class="font-label text-label-sm"
                >
                  {{ selectedRequest.status }}
                </span>
              </div>
              <div>
                <p class="font-label text-label-sm text-muted-text">Identité vérifiée</p>
                <span
                  :class="{
                    'text-success': selectedRequest.identityVerified,
                    'text-error': !selectedRequest.identityVerified
                  }"
                  class="font-label text-label-sm"
                >
                  {{ selectedRequest.identityVerified ? 'Oui' : 'Non' }}
                </span>
              </div>
              <div v-if="selectedRequest.notes">
                <p class="font-label text-label-sm text-muted-text">Notes</p>
                <p class="font-body text-body-md text-ink">{{ selectedRequest.notes }}</p>
              </div>
              <div v-if="selectedRequest.exportUrl">
                <a
                  :href="selectedRequest.exportUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg border border-success text-success font-label text-label-sm hover:bg-success-container transition-colors"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
                  Télécharger l'export
                </a>
              </div>
              <div v-if="canProcess && selectedRequest.status !== 'completed'" class="pt-gutter-md border-t border-border/60 space-y-gutter-sm">
                <p class="font-label text-label-xs text-muted-text">Actions</p>
                <button
                  v-if="selectedRequest.identityVerified"
                  @click="processRequest('effacer')"
                  class="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-error text-error font-label text-label-sm hover:bg-error-container transition-colors"
                >
                  <span class="material-symbols-outlined text-[16px] mr-gutter-sm" aria-hidden="true">delete</span>
                  Effacer les données
                </button>
                <button
                  v-if="selectedRequest.identityVerified"
                  @click="processRequest('exporter')"
                  class="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-primary text-primary font-label text-label-sm hover:bg-primary-container transition-colors"
                >
                  <span class="material-symbols-outlined text-[16px] mr-gutter-sm" aria-hidden="true">download</span>
                  Exporter les données
                </button>
                <button
                  @click="processRequest('traiter')"
                  class="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-success text-success font-label text-label-sm hover:bg-success-container transition-colors"
                >
                  <span class="material-symbols-outlined text-[16px] mr-gutter-sm" aria-hidden="true">check</span>
                  Marquer comme traité
                </button>
              </div>
              <div v-if="!selectedRequest.identityVerified && selectedRequest.status !== 'completed'" class="pt-gutter-md border-t border-border/60">
                <p class="font-label text-label-xs text-muted-text text-error">L'identité du demandeur doit être vérifiée avant traitement.</p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- Process dialog -->
    <div v-if="processDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="processDialogOpen = false"></div>
      <article class="relative z-10 bg-surface border border-border/60 rounded-xl p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-ink mb-gutter-lg">Confirmer l'action</h2>
        <p class="font-body text-body-md text-muted-text mb-gutter-lg">
          Voulez-vous {{ processActionLabel }} pour cette demande ? Cette action sera journalisée.
        </p>
        <div class="flex justify-end gap-gutter-sm pt-gutter-md">
          <button
            type="button"
            @click="processDialogOpen = false"
            class="px-gutter-md py-gutter-sm rounded-lg border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
          >
            Annuler
          </button>
          <button
            type="button"
            @click="confirmProcess"
            :disabled="processing"
            class="px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-muted-text"
          >
            {{ processing ? 'Traitement...' : 'Confirmer' }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';
import { dashboardApi } from '~/utils/api';

const requests = ref([]);
const selectedRequest = ref(null);
const loading = ref(false);
const error = ref<string | null>(null);
const processDialogOpen = ref(false);
const processing = ref(false);
const currentProcessAction = ref<'traiter' | 'rejeter' | 'effacer' | 'exporter' | null>(null);

const canProcess = computed(() => {
  return selectedRequest.value && selectedRequest.value.status !== 'completed';
});

const processActionLabel = computed(() => {
  const labels: Record<string, string> = {
    traiter: 'marquer comme traité',
    rejeter: 'rejeter',
    effacer: 'effacer les données',
    exporter: 'exporter les données',
  };
  return labels[currentProcessAction.value ?? ''] ?? '';
});

onMounted(async () => {
  loading.value = true;
  try {
    requests.value = await dashboardApi.getComplianceRequests();
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
});

async function openRequestDetail(requestId: string) {
  try {
    const detail = await dashboardApi.getComplianceRequestDetail(requestId);
    selectedRequest.value = detail;
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement du détail';
  }
}

function processRequest(action: 'traiter' | 'rejeter' | 'effacer' | 'exporter') {
  if (!selectedRequest.value) return;
  currentProcessAction.value = action;
  processDialogOpen.value = true;
}

async function confirmProcess() {
  if (!selectedRequest.value || !currentProcessAction.value) return;

  processing.value = true;
  try {
    await dashboardApi.processComplianceRequest(selectedRequest.value.id, {
      action: currentProcessAction.value,
    });
    processDialogOpen.value = false;
    currentProcessAction.value = null;
    // Refresh the list
    requests.value = await dashboardApi.getComplianceRequests();
    selectedRequest.value = null;
  } catch (e) {
    error.value = e?.message || 'Erreur lors du traitement';
  } finally {
    processing.value = false;
  }
}
</script>