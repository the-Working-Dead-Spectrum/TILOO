<template>
  <div class="min-h-screen bg-background text-on-background">
    <!-- Mobile header -->
    <header class="bg-background border-b border-outline-variant/60 sticky top-0 z-20 md:hidden">
      <div class="px-gutter-md py-gutter-md flex items-center justify-between">
        <button
          @click="toggleSidebar"
          class="text-on-surface text-[24px]"
          aria-label="Ouvrir le menu"
        >
          <span class="material-symbols-outlined">menu</span>
        </button>
        <div class="flex items-center gap-gutter-sm">
          <div class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">admin_panel_settings</span>
          </div>
          <div class="flex flex-col">
            <h1 class="font-title text-title-sm text-on-surface">TILOO Admin</h1>
          </div>
        </div>
        <button
          @click="logout"
          class="text-on-surface text-[20px]"
          aria-label="Déconnexion"
        >
          <span class="material-symbols-outlined">logout</span>
        </button>
      </div>
    </header>

    <!-- Desktop header (with sidebar open) -->
    <header class="bg-background border-b border-outline-variant/60 sticky top-0 z-10 hidden md:flex">
      <div class="px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between">
        <div class="flex items-center gap-gutter-md">
          <div class="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">admin_panel_settings</span>
          </div>
          <div class="flex flex-col">
            <h1 class="font-title text-title-md text-on-surface">TILOO Admin</h1>
            <span class="font-label text-label-sm text-on-surface-variant">
              Console d'administration
            </span>
          </div>
        </div>

        <div class="flex items-center gap-gutter-md">
          <button
            @click="logout"
            class="px-gutter-md py-gutter-sm rounded-full border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors flex items-center gap-gutter-xs"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            Déconnexion
          </button>
        </div>
      </div>
    </header>

    <!-- Sidebar (desktop) -->
    <Sidebar class="hidden md:block" />

    <!-- Main content -->
    <main class="md:ml-64 px-page-margin md:px-gutter-xl py-gutter-lg">
      <slot />
    </main>

    <footer class="border-t border-outline-variant/60 px-page-margin md:px-gutter-xl py-gutter-md bg-background mt-auto md:ml-64">
      <span class="font-label text-label-sm text-on-surface-variant">
        TILOO Admin — Données agrégées, aucune donnée nominative d'enfant affichée
      </span>
    </footer>

    <!-- Sidebar overlay (mobile) -->
    <div v-if="isSidebarOpen" class="fixed inset-0 bg-black/50 z-30 md:hidden" @click="toggleSidebar"></div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from '~/components/layout/Sidebar.vue';
import { useAuthStore } from '~/stores/auth';
import { useRoute, navigateTo } from '#app';
import { ref, computed } from 'vue';

const authStore = useAuthStore();
const route = useRoute();
const isSidebarOpen = ref(false);

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value;
}

function logout() {
  authStore.logout();
  navigateTo('/connexion');
}
</script>
