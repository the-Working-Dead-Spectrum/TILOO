<script setup lang="ts">
import type { EducationContentDto } from '~/types/api';

const props = defineProps<{
  content: EducationContentDto;
}>();

const emit = defineEmits(['publish', 'withdraw', 'preview', 'withdraw-urgent']);

const statusColor = computed(() => {
  switch (props.content.status) {
    case 'publie': return 'success';
    case 'brouillon': return 'warning';
    case 'relecture': return 'warning';
    case 'retire': return 'error';
    default: return 'outline-variant';
  }
});
</script>

<template>
  <article class="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-md shadow-sm">
    <div class="flex items-center justify-between mb-gutter-sm">
      <div>
        <p class="font-label text-label-sm text-on-surface">{{ content.title }}</p>
        <p class="font-body text-body-xs text-on-surface-variant">{{ content.category }} · {{ content.ageBand }}</p>
      </div>
      <span
        :class="{
          'bg-success text-on-success': statusColor === 'success',
          'bg-warning text-on-warning': statusColor === 'warning',
          'bg-error text-on-error': statusColor === 'error',
          'bg-outline-variant text-on-surface-variant': statusColor === 'outline-variant'
        }"
        class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
      >
        {{ content.status }}
      </span>
    </div>

    <div class="flex items-center justify-between mt-gutter-md">
      <button
        v-if="content.status !== 'publie'"
        @click="$emit('publish', props.content.id)"
        class="px-gutter-md py-gutter-sm rounded-lg border border-success text-success font-label text-label-sm hover:bg-success-container transition-colors"
      >
        Publier
      </button>
      <button
        v-else
        @click="$emit('withdraw', props.content.id)"
        class="px-gutter-md py-gutter-sm rounded-lg border border-error text-error font-label text-label-sm hover:bg-error-container transition-colors"
      >
        Retirer
      </button>
      <button
        @click="$emit('preview', props.content.id)"
        class="px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface-variant hover:bg-surface-container-low transition-colors"
        :aria-label="`Aperçu ${content.title}`"
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">visibility</span>
      </button>
      <button
        @click="$emit('withdraw-urgent', props.content.id)"
        class="px-gutter-md py-gutter-sm rounded-lg border border-warning text-warning font-label text-label-sm hover:bg-warning-container transition-colors"
        :aria-label="`Retrait urgent ${content.title}`"
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">remove_circle_outline</span>
      </button>
    </div>
  </article>
</template>
