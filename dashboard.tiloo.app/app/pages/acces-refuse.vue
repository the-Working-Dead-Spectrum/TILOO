<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-canvas text-ink">
    <div class="text-center">
      <div class="w-24 h-24 rounded-full bg-error-container flex items-center justify-center mx-auto mb-gutter-lg">
        <span class="material-symbols-outlined text-[48px] text-on-error-container" aria-hidden="true">error</span>
      </div>
      <h1 class="font-headline text-headline-lg text-ink mb-gutter-sm">Accès réservé au staff</h1>
      <p class="font-body text-body-md text-muted-text mb-gutter-md">
        Votre compte n’a pas de rôle administrateur TILOO.
      </p>
      <p class="font-body text-body-md text-muted-text mb-gutter-lg">
        Si vous êtes un parent, rendez-vous sur l’application parent.
      </p>
      <a
        href="/"
        class="inline-block px-gutter-md py-gutter-sm rounded-lg border border-brand-teal text-brand-teal font-label text-label-sm hover:bg-brand-teal hover:text-on-primary transition-colors"
      >
        <span class="material-symbols-outlined text-[18px] mr-gutter-sm" aria-hidden="true">login</span>
        Retour à la connexion
      </a>
    </div>
  </div>
</template>

<script setup lang="ts"></script>