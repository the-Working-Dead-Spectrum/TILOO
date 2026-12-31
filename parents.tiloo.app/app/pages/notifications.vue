<template>
  <div class="page">
    <div class="page-head row">
      <div><h1>Notifications</h1><p>Les 20 dernières notifications.</p></div>
      <button v-if="unread.length" type="button" class="btn" :disabled="busy" @click="markAll">Tout marquer comme lu</button>
    </div>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <p v-if="data && !data.notifications.length" class="card">Aucune notification.</p>
    <div v-for="n in data?.notifications ?? []" :key="n.id" class="card row">
      <span><b>{{ n.title }}</b><small>{{ n.body }}</small><small>{{ formatDateTime(String(n.createdAt)) }}</small></span>
      <button v-if="!n.isRead" type="button" class="btn" :disabled="busy" @click="mark(n.id)">Marquer comme lu</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parentApi } from '~/utils/api';
import { formatDateTime } from '~/utils/format';

const { data, pending, busy, error, refresh, run } = useResource(parentApi.dashboard);
const unread = computed(() => (data.value?.notifications ?? []).filter((n) => !n.isRead));
const mark = (id: string) => run(() => parentApi.markRead(id));
const markAll = () => run(() => Promise.all(unread.value.map((n) => parentApi.markRead(n.id))));
</script>
