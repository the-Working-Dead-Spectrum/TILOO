<script setup lang="ts">
import type { RestoreTestDto } from '~/types/api';

const props = defineProps<{
  test: RestoreTestDto;
}>();
</script>

<template>
  <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm flex items-center justify-between">
    <div>
      <p class="font-label text-label-sm text-on-surface">Test de restauration</p>
      <p class="font-body text-body-md text-on-surface-variant">
        {{ new Date(test.testedAt).toLocaleString('fr-FR') }}
      </p>
    </div>

    <span
      class="px-gutter-md py-gutter-xs rounded-full text-xs font-label"
      :class="{
        'bg-success text-on-success': test.status === 'success',
        'bg-error text-on-error': test.status === 'failed'
      }"
    >
      {{ test.status === 'success' ? 'Réussi' : 'Échoué' }}
    </span>
  </article>
</template>
