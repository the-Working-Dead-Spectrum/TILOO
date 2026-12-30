<template>
  <div class="min-h-screen flex flex-col bg-canvas text-ink">
    <!-- Mobile header -->
    <header class="bg-surface border-b border-border sticky top-0 z-20 md:hidden">
      <div class="px-gutter-lg py-gutter-md flex items-center justify-between min-h-[68px]">
        <button
          @click="toggleSidebar"
          class="text-ink text-[24px]"
          aria-label="Ouvrir le menu"
        >
          <span class="material-symbols-outlined">menu</span>
        </button>
        <div class="flex items-center gap-gutter-sm">
          <div class="w-8 h-8 rounded-full bg-brand-teal text-on-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">admin_panel_settings</span>
          </div>
          <div class="flex flex-col">
            <h1 class="font-title text-title-sm text-ink">TILOO Admin</h1>
          </div>
        </div>
        <button
          @click="logout"
          class="text-ink text-[20px]"
          aria-label="Déconnexion"
        >
          <span class="material-symbols-outlined">logout</span>
        </button>
      </div>
    </header>

    <!-- Desktop header -->
    <header class="admin-topbar bg-surface border-b border-border sticky top-0 z-10 hidden md:ml-64 md:flex">
      <div class="px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between min-h-[68px] w-full">
        <nav class="hidden md:flex items-center gap-gutter-md text-label-sm font-label">
          <NuxtLink
            v-for="(item, i) of breadcrumbItems"
            :key="i"
            :to="item.to"
            :class="{ 'text-brand-teal font-semibold': item.active, 'text-muted-text': !item.active }"
            class="transition-colors hover:text-brand-teal"
          >
            {{ item.label }}
          </NuxtLink>
          <span v-if="breadcrumbItems.length > 0" class="text-muted-text text-[10px]">/</span>
          <span class="text-muted-text">{{ currentPageLabel }}</span>
        </nav>

        <div class="flex items-center gap-gutter-md">
          <div class="hidden lg:flex items-center gap-gutter-sm border-r border-border pr-gutter-md">
            <div class="w-8 h-8 rounded-full bg-brand-soft text-brand-teal flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">person</span>
            </div>
            <div class="flex flex-col max-w-44">
              <span class="font-label text-label-sm text-ink truncate">{{ authStore.guardianEmail }}</span>
              <span class="font-label text-label-xs text-muted-text truncate">{{ authStore.guardianRole }}</span>
            </div>
          </div>
          <button
            @click="logout"
            class="flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md border border-border text-label-sm font-label text-ink hover:bg-surface-container-low transition-colors"
          >
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
            Déconnexion
          </button>
        </div>
      </div>
    </header>

    <!-- Sidebar (desktop) -->
    <Sidebar :is-open="isSidebarOpen" @close="isSidebarOpen = false" />

    <!-- Main content -->
    <main class="admin-main flex-1 md:ml-64 px-page-margin md:px-gutter-xl py-gutter-xl pb-20 md:pb-24 w-full">
      <div class="admin-content">
        <slot />
      </div>
    </main>

    <footer class="fixed bottom-0 left-0 right-0 md:left-64 z-30 border-t border-border/60 px-page-margin md:px-gutter-xl py-gutter-md bg-surface">
      <span class="font-label text-label-sm text-muted-text">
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
import { navigateTo } from '#app';
import { ref, computed } from 'vue';
import { useRoute } from '#app';

const authStore = useAuthStore();
const route = useRoute();
const isSidebarOpen = ref(false);

const breadcrumbItems = computed(() => {
  const items: { label: string; to: string; active: boolean }[] = [];
  const path = route.path;

  if (path.startsWith('/dashbord/')) {
    const segment = path.split('/')[2];
    const labels: Record<string, string> = {
      decision: 'Vue d\'ensemble',
      operations: 'Supervision',
      announcements: 'Annonces de service',
      families: 'Familles et appareils',
      team: 'Équipe et habilitations',
      support: 'Support',
      education: 'Contenus éducatifs',
      sites: 'Sites et applications',
      compliance: 'Conformité et RGPD',
      audit: 'Audit et sécurité',
      mfa: 'Double authentification',
    };
    items.push({ label: 'Tableau de bord', to: '/dashbord/decision', active: segment === 'decision' });
    if (segment && segment !== 'decision') {
      items.push({ label: labels[segment] || segment, to: path, active: true });
    }
  }
  return items;
});

const currentPageLabel = computed(() => {
  const segment = route.path.split('/')[2];
  const labels: Record<string, string> = {
    decision: 'Vue d\'ensemble',
    operations: 'Supervision',
    announcements: 'Annonces de service',
    families: 'Familles et appareils',
    team: 'Équipe et habilitations',
    support: 'Support',
    education: 'Contenus éducatifs',
    sites: 'Sites et applications',
    compliance: 'Conformité et RGPD',
    audit: 'Audit et sécurité',
    mfa: 'Double authentification',
  };
  return labels[segment] || 'Accueil';
});

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value;
}

function logout() {
  authStore.logout();
  navigateTo('/connexion');
}
</script>