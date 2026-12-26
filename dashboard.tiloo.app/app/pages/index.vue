<template>
  <div class="min-h-screen flex items-center justify-center bg-background">
    <div class="text-center">
      <div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-gutter-md">
        <span class="material-symbols-outlined text-[32px]" aria-hidden="true">admin_panel_settings</span>
      </div>
      <h1 class="font-headline text-headline-lg text-on-surface mb-gutter-sm">TILOO Admin</h1>
      <p class="font-body text-body-md text-on-surface-variant mb-gutter-lg">
        Redirection vers la page de connexion...
      </p>
      <a
        href="/connexion"
        class="px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors"
      >
        Connexion
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';

onMounted(() => {
  window.location.href = '/connexion';
});
</script>
