<template>
  <default-layout
    page-title="Tableau de bord"
    page-subtitle="Vue d&#39;ensemble de la famille"
    page-icon="dashboard"
    page-description="Que dois-je traiter, où en est chaque enfant, et tout fonctionne-t-il ?"
  >
    <!-- Bandeau supérieur : demandes et alertes -->
    <div v-if="hasPendingRequests" class="mb-gutter-lg p-gutter-md rounded-lg bg-warning-container text-on-warning flex items-center gap-gutter-md border border-outline-variant/60">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">assignment</span>
      <div class="flex flex-col">
        <span class="font-label text-label-lg text-on-warning">{{ pendingRequestsCount }} demande{{ pendingRequestsCount > 1 ? 's' : '' }} en attente</span>
        <span class="font-body text-body-sm text-on-warning-variant">Un enfant demande plus de temps ou un accès.</span>
      </div>
      <a
        href="/demandes"
        class="ml-auto px-gutter-md py-gutter-xs rounded-full bg-warning text-on-warning font-label text-label-sm"
      >
        Voir les demandes
      </a>
    </div>

    <!-- Alertes critiques -->
    <div v-if="hasCriticalAlerts" class="mb-gutter-lg p-gutter-md rounded-lg bg-error-container text-on-error-container flex items-center gap-gutter-md border border-outline-variant/60">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">warning</span>
      <div class="flex flex-col">
        <span class="font-label text-label-lg text-on-error">Appareil hors ligne depuis plus de 48 h</span>
        <span class="font-body text-body-sm text-on-error-variant">La synchronisation n&#39;est plus assurée.</span>
      </div>
    </div>

    <!-- Colonne principale : cartes enfants -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
      <!-- État vide : aucun enfant -->
      <div v-if="children.length === 0" class="col-span-full bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
        <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">person_add</span>
        <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucun enfant créé</h3>
        <p class="font-body text-body-md text-on-surface-variant mb-gutter-lg">
          Commencez par créer le premier profil enfant pour commencer à utiliser TILOO.
        </p>
        <a
          href="/enfants"
          class="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">person_add</span>
          <span>Créer un profil enfant</span>
        </a>
      </div>

      <!-- Cartes enfants -->
      <div
        v-for="child in children"
        :key="child.id"
        class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <!-- En-tête de la carte -->
        <div class="flex items-center gap-gutter-md">
          <div class="w-12 h-12 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">child_care</span>
          </div>
          <div class="flex-1">
            <h3 class="font-headline text-headline-md text-on-surface">{{ child.pseudonym }}</h3>
            <span class="font-label text-label-sm text-on-surface-variant">{{ child.ageBand }} ans · {{ child.language }}</span>
          </div>
          <span
            :class="[
              'px-gutter-sm py-gutter-xs rounded-full text-label-sm font-label',
              child.isActive ? 'bg-success text-on-success' : 'bg-outline-variant text-on-surface-variant'
            ]"
          >
            {{ child.isActive ? 'Actif' : 'Inactif' }}
          </span>
        </div>

        <!-- Temps d'écran -->
        <div class="flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between">
            <span class="font-label text-label-sm text-on-surface-variant">Temps utilisé aujourd&#39;hui</span>
            <span class="font-mono text-mono-md text-on-surface">1h 24min</span>
          </div>
          <div class="w-full bg-surface-container-low rounded-full h-4 overflow-hidden">
            <div
              class="bg-primary h-full transition-all duration-500"
              :style="{ width: childUsagePercent + '%' }"
            ></div>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-label text-label-sm text-on-surface-variant">Temps restant</span>
            <span class="font-mono text-mono-md text-on-surface">36 min</span>
          </div>
        </div>

        <!-- Statut et appareil -->
        <div class="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
          <span class="font-label text-label-sm text-on-surface-variant">
            Dernier appareil : {{ child.lastDevice || 'Non associé' }}
          </span>
          <span class="font-label text-label-sm text-on-surface">{{ child.lastSync || 'hors ligne' }}</span>
        </div>

        <!-- Actions rapides -->
        <div class="flex flex-wrap gap-gutter-sm pt-gutter-md">
          <button
            type="button"
            class="flex-1 min-w-[120px] min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>+15 min</span>
          </button>
          <button
            type="button"
            class="flex-1 min-w-[120px] min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>
            <span>Verrouiller</span>
          </button>
          <button
            type="button"
            class="flex-1 min-w-[120px] min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">rule</span>
            <span>Règles</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Colonne latérale : état des appareils et activité récente -->
    <div class="hidden lg:block lg:col-span-1">
      <!-- État des appareils -->
      <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
        <h3 class="font-headline text-headline-sm text-on-surface">État des appareils</h3>
        <div class="flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-lg bg-surface-container-low">
            <div class="flex items-center gap-gutter-sm">
              <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">tablet_android</span>
              <span class="font-body text-body-sm text-on-surface">Tablette famille</span>
            </div>
            <span class="px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-label text-label-xs">En ligne</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-lg bg-surface-container-low">
            <div class="flex items-center gap-gutter-sm">
              <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">phone_android</span>
              <span class="font-body text-body-sm text-on-surface">Smartphone enfant</span>
            </div>
            <span class="px-gutter-sm py-gutter-xs rounded-full bg-outline-variant text-on-surface-variant font-label text-label-xs">Hors ligne</span>
          </div>
        </div>
      </article>

      <!-- Activité récente -->
      <article class="mt-gutter-lg bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
        <h3 class="font-headline text-headline-sm text-on-surface">Activité récente</h3>
        <div class="flex flex-col gap-gutter-sm max-h-[400px] overflow-y-auto">
          <div class="flex items-center gap-gutter-sm p-gutter-sm rounded-lg bg-surface-container-low">
            <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">schedule</span>
            <div class="flex-1">
              <span class="font-body text-body-sm text-on-surface">Temps écran utilisé</span>
              <span class="font-label text-label-xs text-on-surface-variant">Il y a 2 heures</span>
            </div>
          </div>
          <div class="flex items-center gap-gutter-sm p-gutter-sm rounded-lg bg-surface-container-low">
            <span class="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">lock</span>
            <div class="flex-1">
              <span class="font-body text-body-sm text-on-surface">Appareil verrouillé</span>
              <span class="font-label text-label-xs text-on-surface-variant">Il y a 5 heures</span>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Temps d'écran 7 derniers jours (bas de page) -->
    <section class="mt-gutter-lg bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-lg">Temps d&#39;écran - 7 derniers jours</h3>
      <div class="flex items-end gap-gutter-sm h-48">
        <div
          v-for="day in weeklyData"
          :key="day.day"
          class="flex-1 flex flex-col items-center gap-gutter-xs"
        >
          <div
            class="w-full bg-primary rounded-t-lg transition-all duration-300"
            :style="{ height: day.height + '%' }"
          ></div>
          <span class="font-label text-label-sm text-on-surface-variant">{{ day.day }}</span>
          <span class="font-mono text-mono-sm text-on-surface">{{ day.value }}h</span>
        </div>
      </div>
      <div class="flex justify-between mt-gutter-sm">
        <span class="font-label text-label-sm text-on-surface-variant">Lun</span>
        <span class="font-label text-label-sm text-on-surface-variant">Dim</span>
      </div>
    </section>
  </default-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue';

// Données simulées - à remplacer par des appels API réels
const children = [
  {
    id: 'child-1',
    pseudonym: 'Léo',
    ageBand: '6-9',
    language: 'fr',
    isActive: true,
    lastDevice: 'Tablette famille',
    lastSync: 'Il y a 15 min'
  },
  {
    id: 'child-2',
    pseudonym: 'Chloé',
    ageBand: '3-5',
    language: 'fr',
    isActive: true,
    lastDevice: 'Smartphone enfant',
    lastSync: 'Il y a 2h'
  }
];

const childUsagePercent = 60;

const hasPendingRequests = true;
const pendingRequestsCount = 2;
const hasCriticalAlerts = true;

const weeklyData = [
  { day: 'Lun', value: 1.5, height: 30 },
  { day: 'Mar', value: 2.0, height: 40 },
  { day: 'Mer', value: 1.0, height: 20 },
  { day: 'Jeu', value: 1.8, height: 36 },
  { day: 'Ven', value: 2.5, height: 50 },
  { day: 'Sam', value: 3.0, height: 60 },
  { day: 'Dim', value: 0.5, height: 10 }
];
</script>
