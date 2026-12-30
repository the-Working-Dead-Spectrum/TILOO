<script setup lang="ts">
import SkeletonBlock from '~/components/ui/SkeletonBlock.vue';

withDefaults(
  defineProps<{
    variant?: 'cards' | 'rows';
    count?: number;
  }>(),
  {
    variant: 'rows',
    count: 4,
  },
);
</script>

<template>
  <div role="status" aria-label="Chargement du contenu">
    <div v-if="variant === 'cards'" class="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="item in count" :key="item" class="p-gutter-lg">
        <SkeletonBlock class="h-9 w-9 rounded-xl" />
        <SkeletonBlock class="mt-gutter-lg h-5 w-2/3" />
        <SkeletonBlock class="mt-gutter-md h-4 w-full" />
        <SkeletonBlock class="mt-gutter-sm h-4 w-4/5" />
      </article>
    </div>

    <article v-else class="space-y-gutter-md p-gutter-lg">
      <div v-for="item in count" :key="item" class="flex items-center gap-gutter-md">
        <SkeletonBlock class="h-10 w-10 shrink-0 rounded-full" />
        <div class="min-w-0 flex-1">
          <SkeletonBlock class="h-4 w-1/3" />
          <SkeletonBlock class="mt-gutter-sm h-3 w-2/3" />
        </div>
        <SkeletonBlock class="hidden h-8 w-24 sm:block" />
      </div>
    </article>

    <span class="sr-only">Chargement...</span>
  </div>
</template>
