<template>
  <section>
    <!-- En-tête avec actions -->
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md mb-gutter-lg">
      <div>
        <h3 class="font-headline text-headline-md text-on-surface">Applications installées</h3>
        <p class="font-body text-body-md text-on-surface-variant">
          Gérez l&#39;accès aux applications pour cet enfant.
        </p>
      </div>
      <div class="flex items-center gap-gutter-sm">
        <input
          type="text"
          placeholder="Rechercher une application..."
          class="w-full md:w-64 min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0"
        />
      </div>
    </header>

    <!-- Filtres d'état -->
    <div class="flex flex-wrap gap-gutter-sm mb-gutter-lg">
      <button
        v-for="filter in appFilters"
        :key="filter.id"
        type="button"
        :class="[
          'px-gutter-md py-gutter-sm rounded-full text-label-sm font-label transition-colors whitespace-nowrap',
          activeFilter === filter.id
            ? 'bg-primary text-on-primary'
            : 'bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container-low'
        ]"
      >
        {{ filter.label }}
      </button>
    </div>

    <!-- Liste des applications -->
    <div v-if="apps.length > 0" class="space-y-gutter-sm">
      <div
        v-for="app in apps"
        :key="app.id"
        class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
      >
        <div class="flex items-center gap-gutter-md">
          <div class="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px] text-on-surface" aria-hidden="true">smartphone</span>
          </div>
          <div class="flex flex-col">
            <span class="font-body text-body-md text-on-surface">{{ app.appName }}</span>
            <span v-if="app.packageName" class="font-label text-label-xs text-on-surface-variant mono">
              {{ app.packageName }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-gutter-sm">
          <span
            :class="[
              'px-gutter-sm py-gutter-xs rounded-full text-label-xs font-label',
              app.state === 'ALLOWED'
                ? 'bg-success text-on-success'
                : app.state === 'BLOCKED'
                  ? 'bg-error text-on-error'
                  : 'bg-warning text-on-warning'
            ]"
          >
            {{ app.stateLabel }}
          </span>
          <button
            type="button"
            class="text-label-sm font-label text-primary hover:text-primary-container transition-colors"
          >
            Modifier
          </button>
        </div>
      </div>
    </div>

    <!-- État vide -->
    <div v-else class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
      <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">apps</span>
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucune application</h3>
      <p class="font-body text-body-md text-on-surface-variant">
        Aucune application n&#39;est encore détectée sur les appareils de cet enfant.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
const appFilters = [
  { id: 'all', label: 'Toutes' },
  { id: 'allowed', label: 'Toujours autorisée' },
  { id: 'limited', label: 'Soumise au temps' },
  { id: 'blocked', label: 'Bloquée' }
];

const activeFilter = ref('all');

const apps = [
  {
    id: 'app-1',
    appName: 'YouTube Kids',
    packageName: 'com.google.android.apps.youtube.kids',
    state: 'ALLOWED',
    stateLabel: 'Autorisée'
  },
  {
    id: 'app-2',
    appName: 'Games',
    packageName: 'com.example.games',
    state: 'LIMITED',
    stateLabel: 'Limitée'
  },
  {
    id: 'app-3',
    appName: 'Social App',
    packageName: 'com.example.social',
    state: 'BLOCKED',
    stateLabel: 'Bloquée'
  }
];
</script>
