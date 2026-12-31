<template>
  <div class="card">
    <h2>Règles d’applications</h2>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <p v-if="data && !data.length" class="muted">Aucune règle d’application pour cet enfant.</p>
    <div v-for="rule in data ?? []" :key="rule.id" class="row">
      <span><b>{{ rule.appName }}</b><small>{{ rule.packageName }}</small></span>
      <select :value="rule.state" :disabled="busy" :aria-label="`Règle pour ${rule.appName}`" @change="change(rule.id, $event)">
        <option value="ALLOWED">Toujours autorisée</option>
        <option value="LIMITED">Soumise au temps</option>
        <option value="BLOCKED">Bloquée</option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { parentApi } from '~/utils/api';

const childId = String(useRoute().params.id);
const { data, pending, busy, error, refresh, run } = useResource(() => parentApi.appRules(childId));

const change = (ruleId: string, event: Event) =>
  run(() => parentApi.updateAppRule(childId, ruleId, (event.target as HTMLSelectElement).value));
</script>
