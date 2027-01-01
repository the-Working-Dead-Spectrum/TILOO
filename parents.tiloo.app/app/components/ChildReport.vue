<template>
  <div>
    <label class="period">Période
      <select v-model.number="days" @change="refresh">
        <option :value="7">7 derniers jours</option>
        <option :value="30">30 derniers jours</option>
      </select>
    </label>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <div v-if="data" class="cards">
      <div class="card">
        <h2>Temps total : {{ formatMinutes(data.totalMinutes) }}</h2>
        <div v-for="d in data.days" :key="d.date" class="row"><span>{{ formatDay(d.date) }}</span><b>{{ formatMinutes(d.minutes) }}</b></div>
      </div>
      <div class="card">
        <h2>Par application</h2>
        <p v-if="!data.byApp.length" class="muted">Aucune utilisation sur la période.</p>
        <div v-for="app in data.byApp" :key="app.appName" class="row"><span>{{ app.appName }}</span><b>{{ formatMinutes(app.minutes) }}</b></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { parentApi } from '~/utils/api';
import { formatDay, formatMinutes } from '~/utils/format';

const props = defineProps<{ childId: string }>();
const days = ref(7);
const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const { data, pending, error, refresh } = useResource(() =>
  parentApi.report(props.childId, isoDay(new Date(Date.now() - (days.value - 1) * 86_400_000)), isoDay(new Date())),
);
watch(() => props.childId, refresh);
</script>
