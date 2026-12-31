<template>
  <div class="cards">
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <template v-if="data">
      <form class="stack" @submit.prevent="saveLimit">
        <h2>Limite quotidienne</h2>
        <label>Minutes par jour<input v-model.number="limit" type="number" min="1" max="1440" required /></label>
        <button type="submit" class="btn solid" :disabled="busy">Enregistrer</button>
      </form>

      <div class="card">
        <h2>Temps supplémentaire aujourd’hui</h2>
        <div class="actions">
          <button v-for="m in [15, 30, 60]" :key="m" type="button" class="btn" :disabled="busy" @click="grant(m)">+{{ m }} min</button>
        </div>
        <p v-if="!data.grants.length" class="muted">Aucun temps supplémentaire en cours.</p>
        <div v-for="g in data.grants" :key="g.id" class="row">
          <span>{{ g.minutes }} min, jusqu’au {{ formatDateTime(g.expiresAt) }}</span>
          <button type="button" class="btn danger" :disabled="busy" @click="remove(g.id)">Retirer</button>
        </div>
      </div>

      <div class="card">
        <h2>Verrouillage d’urgence</h2>
        <p class="muted">S’applique à tous les appareils de la famille, à leur prochaine synchronisation.</p>
        <p v-if="!data.devices.length" class="muted">Aucun appareil associé.</p>
        <div v-else class="actions">
          <button type="button" class="btn danger" :disabled="busy" @click="lock('LOCK')">Verrouiller</button>
          <button type="button" class="btn" :disabled="busy" @click="lock('UNLOCK')">Réactiver</button>
        </div>
        <p v-if="notice" role="status">{{ notice }}</p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { parentApi } from '~/utils/api';
import { formatDateTime } from '~/utils/format';

const childId = String(useRoute().params.id);
const { data, pending, busy, error, refresh, run } = useResource(async () => {
  const [child, grants, dashboard] = await Promise.all([
    parentApi.child(childId), parentApi.grants(childId), parentApi.dashboard(),
  ]);
  const active = grants.filter((g) => !g.isUsed && new Date(g.expiresAt) > new Date());
  return { child, grants: active, devices: dashboard.devices };
});

const limit = ref(60);
const notice = ref('');
watch(data, (value) => { if (value) limit.value = value.child.dailyLimitMinutes; });

const saveLimit = () => run(() => parentApi.updateChild(childId, { dailyLimitMinutes: limit.value }));
const remove = (id: string) => run(() => parentApi.deleteGrant(childId, id));
const grant = (minutes: number) => run(() => {
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  return parentApi.createGrant(childId, minutes, endOfDay.toISOString());
});
const lock = (type: 'LOCK' | 'UNLOCK') => run(async () => {
  notice.value = '';
  await Promise.all((data.value?.devices ?? []).map((d) => parentApi.command(d.id, type)));
  notice.value = 'Commande envoyée.';
});
</script>
