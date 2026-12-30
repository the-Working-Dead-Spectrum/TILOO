<script setup lang="ts">
import { computed } from 'vue';
import type { FamilyDto } from '~/types/api';

const props = defineProps<{
  family: FamilyDto;
  selected: boolean;
}>();

const emit = defineEmits(['click', 'suspend', 'reactivate', 'revoke-device']);

const isSuspended = computed(() => props.family.accountState === 'suspended');
</script>

<template>
  <article
    :class="{
      'bg-brand-soft border-brand-teal': props.selected,
      'border border-border bg-surface-container-lowest': !props.selected
    }"
    class="p-gutter-md rounded-lg cursor-pointer transition-colors hover:bg-surface-container-low group"
  >
    <div class="flex items-center justify-between mb-gutter-sm">
      <div>
        <p class="font-label text-label-sm text-ink">{{ family.emailMasked }}</p>
        <p class="font-body text-body-xs text-muted-text">{{ family.devices.length }} appareil{{ family.devices.length > 1 ? 's' : '' }}</p>
      </div>
      <span
        :class="{
          'bg-success-container text-on-success': !isSuspended,
          'bg-error-container text-on-error': isSuspended
        }"
        class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
      >
        {{ isSuspended ? 'Suspendu' : 'Actif' }}
      </span>
    </div>

    <div class="flex items-center justify-between mt-gutter-md">
      <button
        v-if="!isSuspended"
        @click.stop="$emit('suspend', props.family.id)"
        class="px-gutter-md py-gutter-sm rounded-md border border-error text-error font-label text-label-sm hover:bg-error-container transition-colors"
      >
        Suspendre
      </button>
      <button
        v-else
        @click.stop="$emit('reactivate', props.family.id)"
        class="px-gutter-md py-gutter-sm rounded-md border border-success text-success font-label text-label-sm hover:bg-success-container transition-colors"
      >
        Réactiver
      </button>
      <button
        @click.stop="$emit('click', props.family.id)"
        class="px-gutter-md py-gutter-sm rounded-md border border-brand-teal text-brand-teal font-label text-label-sm hover:bg-brand-teal hover:text-on-primary transition-colors"
      >
        Ouvrir le dossier
      </button>
      <button
        v-if="family.devices.length > 0"
        @click.stop="$emit('revoke-device', family.devices[0].id)"
        class="px-gutter-md py-gutter-sm rounded-md border border-outline-variant text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        :aria-label="`Révoquer un appareil de ${family.emailMasked}`"
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">devices_other</span>
      </button>
    </div>
  </article>
</template>