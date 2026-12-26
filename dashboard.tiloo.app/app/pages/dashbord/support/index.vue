<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <h1 class="font-headline text-headline-lg text-on-surface">Support</h1>
      <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
        Gestion des tickets de support et réponses aux familles.
      </p>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
    </div>

    <div v-else>
      <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Tickets</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-outline-variant">
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Sujet</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Famille</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Statut</th>
                <th class="pb-gutter-md font-label text-label-sm text-on-surface-variant">Créé le</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="ticket of tickets" :key="ticket.id" class="border-b border-outline-variant/60">
                <td class="py-gutter-sm font-body text-body-md text-on-surface">{{ ticket.title }}</td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">{{ ticket.familyId || '—' }}</td>
                <td class="py-gutter-sm">
                  <span
                    :class="{
                      'bg-success text-on-success': ticket.status === 'resolu',
                      'bg-warning text-on-warning': ticket.status === 'en_cours',
                      'bg-outline-variant text-on-surface-variant': ticket.status === 'ouvert'
                    }"
                    class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                  >
                    {{ ticket.status }}
                  </span>
                </td>
                <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">
                  {{ new Date(ticket.createdAt).toLocaleDateString('fr-FR') }}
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
const tickets = ref([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    tickets.value = await $fetch('/api/v1/admin/support/tickets', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
});
</script>
