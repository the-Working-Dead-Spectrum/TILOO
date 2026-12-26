<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-background text-on-background">
    <div class="text-center">
      <div class="w-24 h-24 rounded-full bg-error-container flex items-center justify-center mx-auto mb-gutter-lg">
        <span class="material-symbols-outlined text-[48px] text-on-error-container" aria-hidden="true">error</span>
      </div>
      <h1 class="font-headline text-headline-lg text-on-surface mb-gutter-sm">Accès réservé au staff</h1>
      <p class="font-body text-body-md text-on-surface-variant mb-gutter-md">
        Votre compte n\u2019a pas de r\u00f4le administrateur TILOO.
      </p>
      <p class="font-body text-body-md text-on-surface-variant mb-gutter-lg">
        Si vous êtes un parent, rendez-vous sur l\u2019application parent :
      </p>
      <a
        href="http://localhost:3002"
        class="inline-block px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors"
      >
        <span class="material-symbols-outlined text-[18px] mr-gutter-sm" aria-hidden="true">home</span>
        Application parent
      </a>
    </div>
  </div>
</template>

<script setup lang="ts"></script>
