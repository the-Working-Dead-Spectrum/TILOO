<script setup lang="ts">
import type { FamilyDto } from '~/types/api';

const props = defineProps<{
  family: FamilyDto;
}>();

const emit = defineEmits(['suspend', 'reactivate']);

const isSuspended = computed(() => props.family.accountState === 'suspended');
</script>

<template>
  <article class="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-md shadow-sm">
    <div class="flex items-center justify-between mb-gutter-sm">
      <div>
        <p class="font-label text-label-sm text-on-surface">{{ family.emailMasked }}</p>
        <p class="font-body text-body-xs text-on-surface-variant">{{ family.devices.length }} appareil{{ family.devices.length > 1 ? 's' : '' }}</p>
      </div>
      <span
        :class="{
          'bg-success text-on-success': !isSuspended,
          'bg-error text-on-error': isSuspended
        }"
        class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
      >
        {{ isSuspended ? 'Suspendu' : 'Actif' }}
      </span>
    </div>

    <div class="flex items-center justify-between mt-gutter-md">
      <button
        v-if="!isSuspended"
        @click="$emit('suspend', props.family.id)"
        class="px-gutter-md py-gutter-sm rounded-lg border border-error text-error font-label text-label-sm hover:bg-error-container transition-colors"
      >
        Suspendre
      </button>
      <button
        v-else
        @click="$emit('reactivate', props.family.id)"
        class="px-gutter-md py-gutter-sm rounded-lg border border-success text-success font-label text-label-sm hover:bg-success-container transition-colors"
      >
        Réactiver
      </button>
    </div>
  </article>
</template>
