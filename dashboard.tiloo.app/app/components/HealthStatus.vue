<template>
  <article
    class="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-sm"
  >
    <div class="flex items-center justify-between mb-gutter-md">
      <h3 class="font-title text-title-md text-on-surface">{{ service }}</h3>
      <StatusBadge :status="status" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
      <div class="bg-surface-container-low border border-outline-variant/30 rounded-md p-gutter-md">
        <span class="font-label text-label-sm text-on-surface-variant">Temps de réponse</span>
        <span class="font-body text-body-md text-on-surface mt-gutter-xs block">{{ responseTimeMs }} ms</span>
      </div>
      <div class="bg-surface-container-low border border-outline-variant/30 rounded-md p-gutter-md">
        <span class="font-label text-label-sm text-on-surface-variant">Dernière vérification</span>
        <span class="font-body text-body-md text-on-surface mt-gutter-xs block">{{ lastChecked }}</span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { HealthStatusDto } from '~/types/api';
import { computed } from 'vue';
import StatusBadge from '~/components/StatusBadge.vue';

const props = defineProps<{
  health: HealthStatusDto;
}>();

const { health } = props;

const service = computed(() => health.service);
const status = computed(() => health.status);
const responseTimeMs = computed(() => health.responseTimeMs);
const lastChecked = computed(() =>
  health.lastChecked ? new Date(health.lastChecked).toLocaleString('fr-FR') : '—'
);
</script>
