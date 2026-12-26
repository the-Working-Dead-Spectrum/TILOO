<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <h1 class="font-headline text-headline-lg text-on-surface">Sites et applications</h1>
      <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
        Gestion des sites proposés, signalés et retirés.
      </p>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
    </div>

    <div v-else>
      <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Sites</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-outline-variant">
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Nom</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">URL</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Tranche d'âge</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Statut</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Signalements</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="site of sites" :key="site.id" class="border-b border-outline-variant/60">
                <td class="py-gutter-sm font-body text-body-md text-on-surface">{{ site.name }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ site.url }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ site.ageBand }}</td>
                <td class="py-gutter-sm">
                  <span
                    :class="{
                      'bg-success text-on-success': site.status === 'propose',
                      'bg-warning text-on-warning': site.status === 'signale',
                      'bg-error text-on-error': site.status === 'retire'
                    }"
                    class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                  >
                    {{ site.status }}
                  </span>
                </td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ site.reportCount }}</td>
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
const sites = ref([]);
const loading = ref(false);
const error = ref(null);

const hasPermission = (permission: string) => {
  const role = authStore.guardianRole;
  const perms: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: ['site:read', 'site:create', 'site:update', 'site:delete'],
    validateur: ['site:read', 'site:report:read', 'site:report:process'],
    support: ['site:report:read', 'site:report:process'],
  };
  const p = perms[role] ?? [];
  return p.includes('*') || p.includes(permission);
};

onMounted(async () => {
  loading.value = true;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    sites.value = await $fetch('/api/v1/admin/sites', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (e) {
    error.value = e?.message || 'Erreur';
  } finally {
    loading.value = false;
  }
});
</script>
