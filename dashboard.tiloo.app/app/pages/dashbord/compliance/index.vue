<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <h1 class="font-headline text-headline-lg text-on-surface">Conformité et RGPD</h1>
      <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
        Gestion des demandes d'accès, rectification, effacement et export.
      </p>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
    </div>

    <div v-else>
      <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Demandes de conformité</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-outline-variant">
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Type</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Demandeur</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Statut</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Identité vérifiée</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Créé le</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="req of requests" :key="req.id" class="border-b border-outline-variant/60">
                <td class="py-gutter-sm font-body text-body-md text-on-surface">{{ req.type }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ req.requesterEmail }}</td>
                <td class="py-gutter-sm">
                  <span
                    :class="{
                      'bg-success text-on-success': req.status === 'completed',
                      'bg-warning text-on-warning': req.status === 'in_progress',
                      'bg-outline-variant text-on-surface-variant': req.status === 'pending'
                    }"
                    class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                  >
                    {{ req.status }}
                  </span>
                </td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">
                  {{ req.identityVerified ? 'Oui' : 'Non' }}
                </td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">
                  {{ new Date(req.createdAt).toLocaleDateString('fr-FR') }}
                </td>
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
import { useAuthStore } from '~/stores/auth';

const authStore = useAuthStore();
const requests = ref([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    requests.value = await $fetch('/api/v1/admin/compliance/requests', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
});
</script>
