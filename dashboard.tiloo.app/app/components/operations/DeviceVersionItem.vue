<script setup lang="ts">
import type { DeviceVersionDto } from '~/types/api';

const props = defineProps<{
  version: DeviceVersionDto;
}>();
</script>

<template>
  <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm flex items-center justify-between">
    <div>
      <p class="font-label text-label-sm text-on-surface">{{ version.version }}</p>
      <p class="font-body text-body-md text-on-surface-variant">
        {{ version.deviceCount }} appareil{{ version.deviceCount > 1 ? 's' : '' }}
      </p>
    </div>

    <span
      class="px-gutter-md py-gutter-xs rounded-full text-xs font-label"
      :class="{
        'bg-error text-on-error': version.isMinimumRequired,
        'bg-surface-container-low text-on-surface-variant': !version.isMinimumRequired
      }"
    >
      {{ version.isMinimumRequired ? 'Version minimale requise' : 'Standard' }}
    </span>
  </article>
</template>
