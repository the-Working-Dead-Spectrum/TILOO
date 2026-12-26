<script setup lang="ts">
import type { HealthStatusDto } from '~/types/api';
import { useKpiFormat } from '~/composables/useKpiFormat';
import { computed } from 'vue';

const props = defineProps<{
  health: HealthStatusDto;
}>();

const { getStatusColor, getStatusLabel } = useKpiFormat();

const color = computed(() => getStatusColor(props.health.status));
const label = computed(() => getStatusLabel(props.health.status));
const dotClass = computed(() => {
  const c = color.value;
  if (c === 'success') return 'w-8 h-8 rounded-full flex items-center justify-center bg-success';
  if (c === 'warning') return 'w-8 h-8 rounded-full flex items-center justify-center bg-warning';
  return 'w-8 h-8 rounded-full flex items-center justify-center bg-error';
});
const iconColor = computed(() => color.value === 'success' ? 'text-on-success' : 'text-on-error');
const iconName = computed(() => color.value === 'success' ? 'check_circle' : 'error');
const badgeClass = computed(() => {
  const c = color.value;
  if (c === 'success') return 'px-gutter-md py-gutter-xs rounded-full text-xs font-label bg-success text-on-success';
  if (c === 'warning') return 'px-gutter-md py-gutter-xs rounded-full text-xs font-label bg-warning text-on-warning';
  return 'px-gutter-md py-gutter-xs rounded-full text-xs font-label bg-error text-on-error';
});
</script>

<template>
  <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm flex items-center justify-between">
    <div class="flex items-center gap-gutter-md">
      <div :class="dotClass">
        <span class="material-symbols-outlined text-[14px]" :class="iconColor" aria-hidden="true">
          {{ iconName }}
        </span>
      </div>
      <div>
        <p class="font-label text-label-sm text-on-surface">{{ health.service }}</p>
        <p class="font-body text-body-md text-on-surface-variant">
          {{ label }} · {{ health.responseTimeMs }} ms
        </p>
      </div>
    </div>

    <span :class="badgeClass">
      {{ label }}
    </span>
  </article>
</template>
