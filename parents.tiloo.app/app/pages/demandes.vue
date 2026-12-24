<template>
  <default-layout
    page-title="Demandes"
    page-subtitle="Requêtes des enfants"
    page-icon="assignment"
    page-description="Traitez les demandes de temps, d&#39;applications et de sites envoyées par vos enfants."
  >
    <!-- Bandeau si demandes en attente -->
    <div v-if="pendingCount > 0" class="mb-gutter-lg p-gutter-md rounded-lg bg-warning-container text-on-warning flex items-center gap-gutter-md border border-outline-variant/60">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">assignment</span>
      <div class="flex flex-col">
        <span class="font-label text-label-lg text-on-warning">{{ pendingCount }} demande{{ pendingCount > 1 ? 's' : '' }} en attente</span>
        <span class="font-body text-body-sm text-on-warning">Un enfant attend votre décision.</span>
      </div>
    </div>

    <!-- Filtres -->
    <div class="flex flex-wrap gap-gutter-sm mb-gutter-lg">
      <button
        v-for="filter in requestFilters"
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

    <!-- Liste des demandes -->
    <div v-if="requests.length > 0" class="space-y-gutter-sm">
      <div
        v-for="request in requests"
        :key="request.id"
        class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
      >
        <div class="flex-1">
          <div class="flex items-center gap-gutter-sm">
            <span
              class="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0"
            >
              <span class="material-symbols-outlined text-[16px] text-on-surface" aria-hidden="true">
                {{ request.typeIcon }}
              </span>
            </span>
            <div class="flex-1">
              <span class="font-body text-body-sm text-on-surface">{{ request.childName }}</span>
              <span class="font-label text-label-xs text-on-surface-variant">{{ request.type }}</span>
              <span class="font-body text-body-md text-on-surface mt-gutter-xs">{{ request.object }}</span>
            </div>
          </div>
          <span class="font-mono text-mono-sm text-on-surface-variant">{{ request.date }}</span>
        </div>

        <div class="flex items-center gap-gutter-sm">
          <span
            :class="[
              'px-gutter-sm py-gutter-xs rounded-full text-label-xs font-label',
              request.status === 'pending'
                ? 'bg-warning text-on-warning'
                : request.status === 'approved'
                  ? 'bg-success text-on-success'
                  : 'bg-error text-on-error'
            ]"
          >
            {{ request.statusLabel }}
          </span>

          <div v-if="request.status === 'pending'" class="flex gap-gutter-xs">
            <button
              type="button"
              class="min-h-[36px] px-gutter-md rounded-full bg-success text-on-success font-label text-label-sm"
            >
              Accepter
            </button>
            <button
              type="button"
              class="min-h-[36px] px-gutter-md rounded-full bg-error text-on-error font-label text-label-sm"
            >
              Refuser
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- État vide -->
    <div v-else class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
      <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">assignment_turned_in</span>
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucune demande</h3>
      <p class="font-body text-body-md text-on-surface-variant">
        Aucun enfant n&#39;a envoyé de demande pour le moment.
      </p>
    </div>
  </default-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const requestFilters = [
  { id: 'all', label: 'Toutes' },
  { id: 'pending', label: 'En attente' },
  { id: 'approved', label: 'Acceptées' },
  { id: 'rejected', label: 'Refusées' }
];

const activeFilter = ref('all');
const pendingCount = 2;

const requests = [
  {
    id: 'req-1',
    childName: 'Léo',
    type: 'Temps supplémentaire',
    typeIcon: 'add',
    object: '+30 minutes pour terminer ses devoirs',
    date: 'Il y a 15 min',
    status: 'pending',
    statusLabel: 'En attente'
  },
  {
    id: 'req-2',
    childName: 'Chloé',
    type: 'Nouvelle application',
    typeIcon: 'apps',
    object: 'Accès à une application éducative',
    date: 'Il y a 2h',
    status: 'approved',
    statusLabel: 'Acceptée'
  },
  {
    id: 'req-3',
    childName: 'Léo',
    type: 'Site web',
    typeIcon: 'public',
    object: 'Accès à un site de jeux',
    date: 'Hier',
    status: 'rejected',
    statusLabel: 'Refusée'
  }
];
</script>
