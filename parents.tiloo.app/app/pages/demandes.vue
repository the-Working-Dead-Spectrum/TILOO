<template>
  <div class="page">
    <div class="page-head"><h1>Demandes</h1><p>Demandes de temps, d’applications et de sites envoyées par vos enfants.</p></div>
    <div class="actions">
      <button v-for="f in filters" :key="f.id" type="button" class="btn" :class="{ solid: filter === f.id }" @click="filter = f.id">{{ f.label }}</button>
    </div>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <p v-if="data && !shown.length" class="card">Aucune demande.</p>
    <div v-for="r in shown" :key="r.id" class="card row">
      <span><b>{{ r.childName }}</b><small>{{ describeRequest(r) }}</small><small>{{ formatDateTime(r.createdAt) }}</small></span>
      <div v-if="r.status === 'PENDING'" class="actions">
        <button type="button" class="btn solid" :disabled="busy" @click="decide(r.id, 'APPROVED')">Accepter</button>
        <button type="button" class="btn danger" :disabled="busy" @click="decide(r.id, 'DENIED')">Refuser</button>
      </div>
      <span v-else class="pill" :class="{ off: r.status !== 'APPROVED' }">{{ labels[r.status] }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { parentApi } from '~/utils/api';
import { describeRequest, formatDateTime } from '~/utils/format';

const labels = { PENDING: 'En attente', APPROVED: 'Acceptée', DENIED: 'Refusée', CANCELLED: 'Annulée' };
const filters = [
  { id: 'all', label: 'Toutes' },
  { id: 'PENDING', label: 'En attente' },
  { id: 'APPROVED', label: 'Acceptées' },
  { id: 'DENIED', label: 'Refusées' },
];
const filter = ref('all');
const { data, pending, busy, error, refresh, run } = useResource(parentApi.requests);
const shown = computed(() => (data.value ?? []).filter((r) => filter.value === 'all' || r.status === filter.value));
const decide = (id: string, decision: 'APPROVED' | 'DENIED') => run(() => parentApi.decide(id, decision));
</script>
