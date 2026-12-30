<template>
  <div class="min-h-screen bg-canvas text-ink">
    <Sidebar :is-open="mobileOpen" :collapsed="collapsed" @close="mobileOpen = false" />
    <div v-if="mobileOpen" class="fixed inset-0 bg-black/40 z-30 md:hidden" @click="mobileOpen = false" />

    <div class="flex min-h-screen flex-col transition-[margin] duration-200" :class="collapsed ? 'md:ml-[88px]' : 'md:ml-[280px]'">
      <header class="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-gutter-md border-b border-border bg-surface px-gutter-lg md:px-gutter-xl">
        <button type="button" class="flex h-11 w-11 items-center justify-center rounded-sm border border-border text-muted-text hover:bg-canvas" aria-label="Afficher ou réduire le menu" @click="toggle">
          <span class="material-symbols-outlined">menu</span>
        </button>
        <div class="flex items-center gap-gutter-md">
          <div class="hidden sm:block text-right">
            <p class="font-label text-label-sm text-ink">{{ authStore.guardianEmail }}</p>
            <p class="font-label text-label-xs text-muted-text">{{ authStore.guardianRole }}</p>
          </div>
          <span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft font-title text-title-sm text-brand-teal">{{ initial }}</span>
          <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-text hover:bg-canvas" aria-label="Déconnexion" @click="logout">
            <span class="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </header>

      <main class="admin-main flex-1 p-gutter-lg md:p-gutter-xl">
        <div class="admin-content"><slot /></div>
      </main>
      <footer class="border-t border-border px-gutter-xl py-gutter-md font-label text-label-sm text-muted-text">
        TILOO Admin — Données agrégées, aucune donnée nominative d’enfant affichée
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { navigateTo } from '#app';
import Sidebar from '~/components/layout/Sidebar.vue';
import { useAuthStore } from '~/stores/auth';

const authStore = useAuthStore();
const mobileOpen = ref(false);
const collapsed = ref(false);
const initial = computed(() => (authStore.guardianEmail ?? '?').charAt(0).toUpperCase());

function toggle() {
  if (window.matchMedia('(min-width: 768px)').matches) collapsed.value = !collapsed.value;
  else mobileOpen.value = !mobileOpen.value;
}

async function logout() {
  await authStore.logout();
  await navigateTo('/connexion');
}
</script>
