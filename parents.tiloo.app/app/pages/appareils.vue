<template>
  <div class="page">
    <div class="page-head"><h1>Appareils</h1><p>Appareils associés à votre famille.</p></div>
    <p class="card muted">L’association d’un nouvel appareil depuis le portail n’est pas encore disponible.</p>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <p v-if="data && !data.devices.length" class="card">Aucun appareil associé.</p>
    <div v-for="d in data?.devices ?? []" :key="d.id" class="card row">
      <span><b>{{ d.name }}</b><small>Dernière synchronisation : {{ formatDateTime(d.lastSyncAt) }}</small></span>
      <div class="actions">
        <span class="pill" :class="{ off: !d.online }">{{ d.online ? 'En ligne' : 'Hors ligne' }}</span>
        <button type="button" class="btn danger" :disabled="busy" @click="remove(d.id, d.name)">Retirer</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { parentApi } from '~/utils/api';
import { formatDateTime } from '~/utils/format';

const { data, pending, busy, error, refresh, run } = useResource(parentApi.dashboard);

function remove(id: string, name: string) {
  if (window.confirm(`Retirer l’appareil « ${name} » ?`)) run(() => parentApi.removeDevice(id));
}
</script>
