<template>
  <div class="page">
    <div class="page-head row">
      <div><h1>Mes enfants</h1><p>Profils, tranches d’âge et règles d’utilisation.</p></div>
      <NuxtLink to="/enfants/creer" class="btn solid">Ajouter un enfant</NuxtLink>
    </div>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <p v-if="data && !data.children.length" class="card">Aucun enfant créé pour le moment.</p>
    <div v-if="data" class="cards">
      <div v-for="child in data.children" :key="child.id" class="card">
        <div class="row">
          <span><b>{{ child.pseudonym }}</b><small>{{ child.ageBand }} ans</small></span>
          <span class="pill" :class="{ off: !child.isActive }">{{ child.isActive ? 'Actif' : 'Inactif' }}</span>
        </div>
        <div class="row"><span>Aujourd’hui</span><b>{{ formatMinutes(child.todayUsedMinutes) }} sur {{ formatMinutes(child.dailyLimitMinutes) }}</b></div>
        <div class="actions">
          <NuxtLink :to="`/enfants/${child.id}/temps`" class="btn">Temps d’écran</NuxtLink>
          <NuxtLink :to="`/enfants/${child.id}/applications`" class="btn">Applications</NuxtLink>
          <NuxtLink :to="`/enfants/${child.id}/rapports`" class="btn">Rapports</NuxtLink>
          <NuxtLink :to="`/enfants/${child.id}/profil`" class="btn">Profil</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { parentApi } from '~/utils/api';
import { formatMinutes } from '~/utils/format';

const { data, pending, error, refresh } = useResource(parentApi.dashboard);
</script>
