<template>
  <div class="page">
    <div class="page-head"><h1>{{ childPseudonym }}</h1></div>
    <!-- Sous-navigation de l'enfant -->
    <nav class="mb-gutter-lg border-b border-outline-variant/60">
      <div class="overflow-x-auto pb-gutter-sm no-scrollbar">
        <div class="flex gap-gutter-lg">
          <a
            :href="`/enfants/${childId}/temps`"
            :class="[
              'px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors whitespace-nowrap',
              activeTab === 'temps' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            Temps d&#39;écran
          </a>
          <a
            :href="`/enfants/${childId}/applications`"
            :class="[
              'px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors whitespace-nowrap',
              activeTab === 'applications' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            Applications
          </a>
          <a
            :href="`/enfants/${childId}/sites`"
            :class="[
              'px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors whitespace-nowrap',
              activeTab === 'sites' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            Sites
          </a>
          <a
            :href="`/enfants/${childId}/rapports`"
            :class="[
              'px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors whitespace-nowrap',
              activeTab === 'rapports' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            Rapports
          </a>
          <a
            :href="`/enfants/${childId}/profil`"
            :class="[
              'px-gutter-md py-gutter-sm rounded-full text-label-lg font-label transition-colors whitespace-nowrap',
              activeTab === 'profil' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-low'
            ]"
          >
            Profil
          </a>
        </div>
      </div>
    </nav>

    <!-- Contenu de la page active -->
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from '#vue-router';
import { ref, computed } from 'vue';

const route = useRoute();
const childId = ref(route.params.id as string);
const activeTab = computed(() => route.path.split('/')[3] || 'temps');

const childPseudonym = computed(() => {
  const names: Record<string, string> = {
    'child-1': 'Léo',
    'child-2': 'Chloé'
  };
  return names[childId.value] || 'Enfant';
});
</script>
