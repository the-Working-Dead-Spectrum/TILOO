<script setup lang="ts">
import type { BackupStatusDto } from '~/types/api';
import { useBackupFormat } from '~/composables/useBackupFormat';
import { computed } from 'vue';

const props = defineProps<{
  backup: BackupStatusDto;
}>();

const { formatSize, getStatusColor, getStatusLabel } = useBackupFormat();

const color = computed(() => getStatusColor(props.backup.status));
const label = computed(() => getStatusLabel(props.backup.status));
const dotClass = computed(() => {
  const c = color.value;
  if (c === 'success') return 'w-6 h-6 rounded-full flex items-center justify-center bg-success';
  if (c === 'error') return 'w-6 h-6 rounded-full flex items-center justify-center bg-error';
  return 'w-6 h-6 rounded-full flex items-center justify-center bg-warning';
});
const iconColor = computed(() => color.value === 'success' ? 'text-on-success' : 'text-on-error');
const iconName = computed(() => {
  const s = props.backup.status;
  if (s === 'success') return 'check_circle';
  if (s === 'failed') return 'error';
  return 'hourglass_empty';
});
const badgeClass = computed(() => {
  const c = color.value;
  if (c === 'success') return 'px-gutter-sm py-gutter-xs rounded-full text-xs font-label bg-success text-on-success';
  if (c === 'error') return 'px-gutter-sm py-gutter-xs rounded-full text-xs font-label bg-error text-on-error';
  return 'px-gutter-sm py-gutter-xs rounded-full text-xs font-label bg-warning text-on-warning';
});
</script>

<template>
  <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm flex items-center justify-between">
    <div class="flex flex-col">
      <p class="font-label text-label-sm text-on-surface">
        {{ backup.type === 'full' ? 'Sauvegarde complète' : 'Sauvegarde incrémentale' }}
      </p>
      <p class="font-body text-body-md text-on-surface-variant">
        {{ new Date(backup.startedAt).toLocaleString('fr-FR') }}
      </p>
    </div>

    <div class="flex items-center gap-gutter-sm">
      <div :class="dotClass">
        <span class="material-symbols-outlined text-[12px]" :class="iconColor" aria-hidden="true">
          {{ iconName }}
        </span>
      </div>
      <span :class="badgeClass">
        {{ label }}
      </span>
    </div>
  </article>
</template>
