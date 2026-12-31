<template>
  <div class="default-layout min-h-screen bg-background text-on-background">
    <header class="parent-topbar hidden lg:flex items-center justify-between px-gutter-xl">
      <div class="flex items-center gap-gutter-sm">
        <span class="font-label text-label-sm uppercase tracking-[0.14em] text-on-surface-variant">TILOO</span>
        <span class="material-symbols-outlined text-[16px] text-outline-variant" aria-hidden="true">chevron_right</span>
        <span class="font-label text-label-sm text-on-surface">{{ currentPageLabel }}</span>
      </div>
      <div class="flex items-center gap-gutter-md">
        <div class="flex items-center gap-gutter-sm border-r border-outline-variant/60 pr-gutter-md">
          <div class="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
            <span class="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">person</span>
          </div>
          <div class="flex flex-col max-w-44">
            <span class="font-label text-label-sm text-on-surface truncate">{{ guardianEmail }}</span>
            <span class="font-label text-label-xs text-on-surface-variant truncate">{{ guardianRole }}</span>
          </div>
        </div>
        <button
          type="button"
          @click="logout"
          class="flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
          Déconnexion
        </button>
      </div>
    </header>

    <header class="parent-topbar lg:hidden flex items-center justify-between px-gutter-md">
      <div class="flex items-center gap-gutter-sm">
        <div class="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">family_restroom</span>
        </div>
        <div>
          <span class="block font-title text-title-sm text-on-surface">TILOO Parent</span>
          <span class="block font-label text-label-xs text-on-surface-variant">{{ currentPageLabel }}</span>
        </div>
      </div>
      <button type="button" @click="logout" class="w-10 h-10 flex items-center justify-center rounded-lg" aria-label="Déconnexion">
        <span class="material-symbols-outlined" aria-hidden="true">logout</span>
      </button>
    </header>

    <!-- Barre latérale bureau -->
    <aside
      class="sidebar hidden lg:flex lg:flex-col lg:justify-between lg:w-64 lg:shrink-0 min-h-[1024px] bg-surface-container-lowest border-r border-outline-variant/60"
    >
      <div class="flex flex-col gap-gutter-xl p-gutter-xl">
        <div class="sidebar-brand flex items-center gap-gutter-md px-gutter-md py-gutter-md">
          <div class="w-11 h-11 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">family_restroom</span>
          </div>
          <div class="flex flex-col">
            <span class="font-title text-title-md text-on-surface">TILOO Parent</span>
            <span class="font-label text-label-sm text-on-surface-variant">Centre de pilotage</span>
          </div>
        </div>

        <nav aria-label="Navigation TILOO Parent" class="flex flex-col gap-gutter-xs">
          <a
            href="/tableau-de-bord"
            :class="[
              'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
              currentRoute === '/tableau-de-bord'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">home</span>
            <span>Tableau de bord</span>
          </a>
          <a
            href="/demandes"
            :class="[
              'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
              currentRoute.startsWith('/demandes')
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">assignment</span>
            <span>Demandes</span>
          </a>
          <a
            href="/enfants"
            :class="[
              'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
              currentRoute.startsWith('/enfants')
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">family_restroom</span>
            <span>Enfants</span>
          </a>
          <a
            href="/rapports"
            :class="[
              'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
              currentRoute.startsWith('/rapports')
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">bar_chart</span>
            <span>Rapports</span>
          </a>
          <a
            href="/appareils"
            :class="[
              'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
              currentRoute.startsWith('/appareils')
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">devices</span>
            <span>Appareils</span>
          </a>
          <a
            href="/notifications"
            :class="[
              'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
              currentRoute.startsWith('/notifications')
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
            <span>Notifications</span>
          </a>
        </nav>

        <div class="mt-auto p-gutter-md rounded-lg bg-surface-container-low flex flex-col gap-gutter-xs">
          <div class="flex items-center gap-gutter-xs text-success">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">devices</span>
            <span class="font-label text-label-sm text-on-surface">3 appareils associés</span>
          </div>
          <span class="font-body text-body-md text-on-surface-variant">
            2 en ligne · 1 hors ligne · Temps cumulé actif.
          </span>
        </div>
      </div>

      <div class="p-gutter-md">
        <a
          href="/compte"
          :class="[
            'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors',
            currentRoute.startsWith('/compte')
              ? 'bg-primary text-on-primary'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          ]"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">settings</span>
          <span>Compte et famille</span>
        </a>
      </div>
    </aside>

    <!-- Barre de navigation mobile/tablette -->
    <nav class="parent-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest border-t border-outline-variant/60">
      <div class="max-w-lg mx-auto grid grid-cols-5 py-gutter-sm px-gutter-xs">
        <a
          href="/tableau-de-bord"
          :class="[
            'flex flex-col items-center gap-gutter-xs text-label-sm font-label transition-colors',
            currentRoute === '/' || currentRoute === '/tableau-de-bord'
              ? 'text-primary'
              : 'text-on-surface-variant'
          ]"
        >
          <span class="material-symbols-outlined text-[22px]" aria-hidden="true">home</span>
          <span>Accueil</span>
        </a>
        <a
          href="/enfants"
          :class="[
            'flex flex-col items-center gap-gutter-xs text-label-sm font-label transition-colors',
            currentRoute.startsWith('/enfants')
              ? 'text-primary'
              : 'text-on-surface-variant'
          ]"
        >
          <span class="material-symbols-outlined text-[22px]" aria-hidden="true">family_restroom</span>
          <span>Enfants</span>
        </a>
        <a
          href="/demandes"
          :class="[
            'flex flex-col items-center gap-gutter-xs text-label-sm font-label transition-colors',
            currentRoute.startsWith('/demandes')
              ? 'text-primary'
              : 'text-on-surface-variant'
          ]"
        >
          <span class="material-symbols-outlined text-[22px]" aria-hidden="true">assignment</span>
          <span>Demandes</span>
        </a>
        <a
          href="/rapports"
          :class="[
            'flex flex-col items-center gap-gutter-xs text-label-sm font-label transition-colors',
            currentRoute.startsWith('/rapports')
              ? 'text-primary'
              : 'text-on-surface-variant'
          ]"
        >
          <span class="material-symbols-outlined text-[22px]" aria-hidden="true">bar_chart</span>
          <span>Rapports</span>
        </a>
        <a href="/appareils" class="flex flex-col items-center gap-gutter-xs text-label-sm font-label" :class="currentRoute === '/appareils' ? 'text-primary' : 'text-on-surface-variant'"><span class="material-symbols-outlined text-[22px]" aria-hidden="true">devices</span><span>Appareils</span></a>
        <a href="/notifications" class="flex flex-col items-center gap-gutter-xs text-label-sm font-label" :class="currentRoute === '/notifications' ? 'text-primary' : 'text-on-surface-variant'"><span class="material-symbols-outlined text-[22px]" aria-hidden="true">notifications</span><span>Alertes</span></a>
        <a href="/compte" class="flex flex-col items-center gap-gutter-xs text-label-sm font-label" :class="currentRoute === '/compte' ? 'text-primary' : 'text-on-surface-variant'"><span class="material-symbols-outlined text-[22px]" aria-hidden="true">settings</span><span>Compte</span></a>
      </div>
    </nav>

    <!-- Contenu principal -->
    <main
      class="flex-1 min-w-0 max-w-[1280px] mx-auto w-full flex flex-col gap-gutter-xl px-page-margin md:px-gutter-xl py-gutter-lg lg:py-gutter-xl pb-24 lg:pb-gutter-xl"
    >
      <!-- En-tête de page -->
      <header v-if="showHeader" class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <div class="flex flex-wrap items-center gap-gutter-sm">
            <h1 v-if="pageTitle" class="font-headline text-headline-lg text-on-surface">{{ pageTitle }}</h1>
            <span
              v-if="pageSubtitle"
              class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-aqua-sky text-primary font-label text-label-sm"
            >
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">{{ pageIcon }}</span>
              <span>{{ pageSubtitle }}</span>
            </span>
          </div>
          <p v-if="pageDescription" class="font-body text-body-md text-on-surface-variant">
            {{ pageDescription }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <slot name="header-actions" />
        </div>
      </header>

      <!-- Contenu -->
      <slot />

      <!-- Barre de notifications/alertes -->
      <div v-if="showAlerts" class="mt-gutter-lg">
        <slot name="alerts" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from '#vue-router';
import { computed } from 'vue';
import { useAuthStore } from '~/stores/auth';
import { navigateTo } from '#app';

const route = useRoute();
const currentRoute = computed(() => route.path);
const authStore = useAuthStore();
const guardianEmail = computed(() => authStore.guardianEmail ?? 'Compte parent');
const guardianRole = computed(() => authStore.guardianRole ?? 'Parent');
const currentPageLabel = computed(() => {
  const labels: Record<string, string> = {
    '/tableau-de-bord': 'Tableau de bord',
    '/demandes': 'Demandes',
    '/enfants': 'Enfants',
    '/rapports': 'Rapports',
    '/appareils': 'Appareils',
    '/notifications': 'Notifications',
    '/compte': 'Compte et famille',
  };
  return labels[currentRoute.value] ?? 'TILOO Parent';
});

function logout() {
  authStore.logout();
  navigateTo('/');
}

defineProps<{
  pageTitle?: string;
  pageSubtitle?: string;
  pageDescription?: string;
  pageIcon?: string;
  showHeader?: boolean;
  showAlerts?: boolean;
}>()
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
}
</style>
