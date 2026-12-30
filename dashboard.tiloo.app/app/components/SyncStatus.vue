<template>
  <article
    class="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-sm"
  >
    <div class="flex items-center justify-between mb-gutter-md">
      <h3 class="font-title text-title-md text-on-surface">Synchronisation des appareils</h3>
      <span class="font-label text-label-sm text-on-surface-variant">
        {{ sync.length }} appareil(s)
      </span>
    </div>

    <div v-if="sync.length === 0" class="text-center py-gutter-lg">
      <span class="font-body text-body-md text-on-surface-variant">Aucune donnée de synchronisation.</span>
    </div>

    <table
      v-else
      class="w-full border-collapse text-left"
    >
      <thead>
        <tr class="border-b border-outline-variant/30">
          <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm">Appareil</th>
          <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Dernière sync</th>
          <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Événements en attente</th>
          <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Erreurs</th>
          <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Statut</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s of sync" :key="s.deviceId" class="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors">
          <td data-label="Appareil" class="font-body text-body-md text-on-surface py-gutter-sm">{{ s.deviceId }}</td>
          <td data-label="Dernière sync" class="font-body text-body-md text-on-surface py-gutter-sm text-right mono">
            {{ s.lastSyncAt ? new Date(s.lastSyncAt).toLocaleString('fr-FR') : '—' }}
          </td>
          <td data-label="Événements en attente" class="font-body text-body-md text-on-surface py-gutter-sm text-right">{{ s.pendingEvents }}</td>
          <td data-label="Erreurs"
            class="font-body text-body-md py-gutter-sm text-right"
            :class="{
              'text-error': s.errors > 0,
              'text-on-surface-variant': s.errors === 0
            }"
          >
            {{ s.errors }}
          </td>
          <td data-label="Statut" class="py-gutter-sm">
            <StatusBadge
              :status="s.errors > 0 ? 'down' : s.pendingEvents > 0 ? 'degraded' : 'healthy'"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </article>
</template>

<script setup lang="ts">
import type { SyncStatusDto } from '~/types/api';
import StatusBadge from '~/components/StatusBadge.vue';

const props = defineProps<{
  sync: SyncStatusDto[];
}>();

const { sync } = props;
</script>
