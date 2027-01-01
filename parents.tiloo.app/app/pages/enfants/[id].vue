<template>
  <div class="page">
    <div class="page-head"><h1>{{ data?.pseudonym ?? 'Enfant' }}</h1></div>
    <nav class="actions" aria-label="Sections du profil">
      <NuxtLink v-for="tab in tabs" :key="tab.path" :to="`/enfants/${childId}/${tab.path}`" class="btn" active-class="solid">{{ tab.label }}</NuxtLink>
    </nav>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <NuxtPage v-if="data" />
  </div>
</template>

<script setup lang="ts">
import { parentApi } from '~/utils/api';

const childId = String(useRoute().params.id);
const tabs = [
  { path: 'temps', label: 'Temps d’écran' },
  { path: 'applications', label: 'Applications' },
  { path: 'sites', label: 'Sites' },
  { path: 'rapports', label: 'Rapports' },
  { path: 'profil', label: 'Profil' },
];
const { data, pending, error, refresh } = useResource(() => parentApi.child(childId));
</script>
