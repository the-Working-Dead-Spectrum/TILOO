<template>
  <default-layout
    page-title="Mes enfants"
    page-subtitle="Profils et règles"
    page-icon="family_restroom"
    page-description="Gérez les profils enfants, leurs tranches d&#39;âge et leurs règles d&#39;utilisation."
  >
    <!-- État vide -->
    <div v-if="children.length === 0" class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
      <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">person_add</span>
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucun enfant créé</h3>
      <p class="font-body text-body-md text-on-surface-variant mb-gutter-lg">
        Commencez par créer le premier profil enfant.
      </p>
      <a
        href="/enfants/creer"
        class="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg"
      >
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">person_add</span>
        <span>Créer un profil</span>
      </a>
    </div>

    <!-- Liste des enfants -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
      <div
        v-for="child in children"
        :key="child.id"
        class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md hover:shadow-md transition-shadow"
      >
        <!-- En-tête de la carte enfant -->
        <div class="flex items-center gap-gutter-md">
          <div class="w-14 h-14 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[28px]" aria-hidden="true">child_care</span>
          </div>
          <div class="flex-1">
            <h3 class="font-headline text-headline-md text-on-surface">{{ child.pseudonym }}</h3>
            <div class="flex items-center gap-gutter-sm mt-gutter-xs">
              <span class="font-label text-label-sm text-on-surface-variant">{{ child.ageBand }} ans</span>
              <span class="px-gutter-xs py-gutter-xs rounded-full bg-surface-container-low text-label-sm font-label text-on-surface-variant">
                {{ child.language }}
              </span>
            </div>
          </div>
          <a
            :href="`/enfants/${child.id}`"
            class="text-label-sm font-label text-primary hover:text-primary-container transition-colors"
          >
            Voir le profil <span class="material-symbols-outlined text-[16px]" aria-hidden="true">chevron_right</span>
          </a>
        </div>

        <!-- Résumé rapide -->
        <div class="p-gutter-md rounded-lg bg-surface-container-low flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Temps aujourd&#39;hui</span>
            <span class="font-mono text-mono-md text-on-surface">1h 24min</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Temps restant</span>
            <span class="font-mono text-mono-md text-on-surface">36 min</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Statut</span>
            <span
              :class="[
                'px-gutter-sm py-gutter-xs rounded-full text-label-sm font-label',
                child.isActive ? 'bg-success text-on-success' : 'bg-outline-variant text-on-surface-variant'
              ]"
            >
              {{ child.isActive ? 'Actif' : 'Inactif' }}
            </span>
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-auto pt-gutter-md">
          <div class="flex flex-col gap-gutter-sm">
            <a
              :href="`/enfants/${child.id}/temps`"
              class="flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-sm hover:bg-surface-container-low transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">schedule</span>
              <span>Temps d&#39;écran</span>
            </a>
            <a
              :href="`/enfants/${child.id}/applications`"
              class="flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-sm hover:bg-surface-container-low transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">apps</span>
              <span>Applications</span>
            </a>
            <a
              :href="`/enfants/${child.id}/sites`"
              class="flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-sm hover:bg-surface-container-low transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">public</span>
              <span>Sites autorisés</span>
            </a>
            <a
              :href="`/enfants/${child.id}/rapports`"
              class="flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-sm hover:bg-surface-container-low transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">bar_chart</span>
              <span>Rapports</span>
            </a>
            <a
              :href="`/enfants/${child.id}/profil`"
              class="flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-sm hover:bg-surface-container-low transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">person</span>
              <span>Profil</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Bouton ajouter un enfant (flottant sur mobile, en bas sur desktop) -->
    <div class="lg:hidden fixed bottom-gutter-lg right-gutter-lg z-30">
      <a
        href="/enfants/creer"
        class="flex items-center gap-gutter-sm min-h-[56px] px-gutter-xl rounded-full bg-primary text-on-primary shadow-lg font-label text-label-lg hover:bg-primary-container transition-colors"
      >
        <span class="material-symbols-outlined text-[24px]" aria-hidden="true">person_add</span>
        <span>Ajouter enfant</span>
      </a>
    </div>
  </default-layout>
</template>

<script setup lang="ts">
// Données simulées - à remplacer par des appels API réels
const children = [
  {
    id: 'child-1',
    pseudonym: 'Léo',
    ageBand: '6-9',
    language: 'fr',
    isActive: true
  },
  {
    id: 'child-2',
    pseudonym: 'Chloé',
    ageBand: '3-5',
    language: 'fr',
    isActive: true
  }
];
</script>
