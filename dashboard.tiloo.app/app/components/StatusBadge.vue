<template>
  <span
    class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full text-label-xs font-label"
    :class="{
      'bg-success text-on-success': status === 'healthy',
      'bg-warning text-on-warning': status === 'degraded',
      'bg-error text-on-error': status === 'down'
    }"
  >
    <span class="material-symbols-outlined text-[14px]" aria-hidden="true">
      {{ statusIcon }}
    </span>
    {{ statusLabel }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  status: 'healthy' | 'degraded' | 'down';
}>();

const { status } = props;

const statusIcon = computed(() => {
  const icons: Record<string, string> = {
    healthy: 'check_circle',
    degraded: 'warning',
    down: 'error'
  };
  return icons[status] ?? 'help';
});

const statusLabel = computed(() => {
  const labels: Record<string, string> = {
    healthy: 'Opérationnel',
    degraded: 'Dégradé',
    down: 'Indisponible'
  };
  return labels[status] ?? status;
});
</script>
