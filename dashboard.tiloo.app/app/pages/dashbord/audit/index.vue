<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <h1 class="font-headline text-headline-lg text-on-surface">Audit et sécurité</h1>
      <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
        Journal d'audit immuable des actions administratives.
      </p>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
    </div>

    <div v-else>
      <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Journal d'audit</h2>
        <p class="font-body text-body-md text-on-surface-variant mb-gutter-md">
          Ce journal est non modifiable. Même le super administrateur ne peut pas supprimer ou modifier les événements.
        </p>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-outline-variant">
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Action</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Auteur</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Cible</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Date</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">IP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log of logs" :key="log.id" class="border-b border-outline-variant/60">
                <td class="py-gutter-sm font-body text-body-md text-on-surface">{{ log.action }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ log.auteurEmail }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ log.cible }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ new Date(log.createdAt).toLocaleString('fr-FR') }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ log.ip || '—' }}</td>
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

const logs = ref([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    logs.value = await $fetch('/api/v1/admin/audit', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
});
</script>
