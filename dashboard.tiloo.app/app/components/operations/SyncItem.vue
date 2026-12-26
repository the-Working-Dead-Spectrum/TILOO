<script setup lang="ts">
import type { SyncStatusDto } from '~/types/api';
import { computed } from 'vue';

const props = defineProps<{
  sync: SyncStatusDto;
}>();

const getStatusColor = (errors: number): string => {
  if (errors === 0) return 'success';
  if (errors < 5) return 'warning';
  return 'error';
};

const getStatusLabel = (errors: number): string => {
  if (errors === 0) return 'Synchronisé';
  if (errors < 5) return 'Quelques erreurs';
  return 'Erreurs critiques';
};

const statusColor = computed(() => getStatusColor(props.sync.errors));
const statusLabel = computed(() => getStatusLabel(props.sync.errors));
const iconColor = computed(() => props.sync.errors === 0 ? 'text-on-success' : 'text-on-error');
const iconName = computed(() => props.sync.errors === 0 ? 'check_circle' : 'error');
const dotClass = computed(() => {
  const c = statusColor.value;
  if (c === 'success') return 'bg-success flex items-center justify-center';
  if (c === 'warning') return 'bg-warning flex items-center justify-center';
  return 'bg-error flex items-center justify-center';
});
const badgeClass = computed(() => {
  const c = statusColor.value;
  if (c === 'success') return 'px-gutter-sm py-gutter-xs rounded-full text-xs font-label bg-success text-on-success';
  if (c === 'warning') return 'px-gutter-sm py-gutter-xs rounded-full text-xs font-label bg-warning text-on-warning';
  return 'px-gutter-sm py-gutter-xs rounded-full text-xs font-label bg-error text-on-error';
});
</script>

<template>
  <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm flex items-center justify-between">
    <div class="flex flex-col">
      <p class="font-label text-label-sm text-on-surface">{{ sync.deviceId }}</p>
      <p class="font-body text-body-md text-on-surface-variant">
        Dernière sync : {{ new Date(sync.lastSyncAt).toLocaleString('fr-FR') }}
      </p>
    </div>

    <div class="flex items-center gap-gutter-sm">
      <div :class="dotClass">
        <span class="material-symbols-outlined text-[12px]" :class="iconColor" aria-hidden="true">
          {{ iconName }}
        </span>
      </div>
      <span :class="badgeClass">
        {{ statusLabel }}
      </span>
    </div>
  </article>
</template>
