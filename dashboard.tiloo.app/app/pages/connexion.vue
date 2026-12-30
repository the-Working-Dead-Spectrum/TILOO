<template>
  <div class="auth-page min-h-screen flex flex-col bg-canvas text-ink">
    <!-- En-tête -->
    <header class="bg-surface border-b border-border px-page-margin md:px-gutter-xl py-gutter-lg flex items-center justify-between">
      <div class="flex items-center gap-gutter-sm">
        <div class="w-10 h-10 rounded-full bg-brand-teal text-on-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[24px]" aria-hidden="true">admin_panel_settings</span>
        </div>
        <div class="flex flex-col">
          <h1 class="font-title text-title-md text-ink">TILOO Admin</h1>
          <span class="font-label text-label-sm text-muted-text">Connexion administrateur</span>
        </div>
      </div>
    </header>

    <!-- Contenu principal centré -->
    <main class="flex-1 flex items-center justify-center px-page-margin md:px-gutter-xl py-gutter-lg">
      <div class="w-full max-w-md">
        <!-- Carte de connexion -->
        <article class="bg-surface border border-border rounded-lg p-gutter-xl shadow-sm">
          <div class="text-center mb-gutter-xl">
            <h2 class="font-headline text-headline-md text-ink">Connexion admin</h2>
            <p class="font-body text-body-md text-muted-text mt-gutter-sm">
              Accédez à la console d’administration TILOO. L’authentification se fait via Google.
            </p>
          </div>

          <!-- Connexion Google (unique point d'entrée) -->
          <button
            @click="loginWithGoogle"
            :disabled="isLoading"
            class="w-full min-h-[44px] px-gutter-lg rounded-md border border-brand-teal bg-brand-teal text-on-primary font-label text-label-lg flex items-center justify-center gap-gutter-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-on-surface-variant"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
            Se connecter avec Google
          </button>

          <div v-if="authError" class="mt-gutter-lg p-gutter-md rounded-md bg-error-container text-on-error-container flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
            <span class="font-body text-body-md">{{ authError }}</span>
          </div>
        </article>

        <!-- Liens secondaires -->
        <div class="mt-gutter-lg text-center space-y-gutter-sm">
          <div class="font-body text-body-md text-muted-text">
            Retour vers l’application parent ?
            <a
              href="/"
              class="font-label text-label-sm text-brand-teal hover:text-primary-container transition-colors"
            >
              Page d’accueil
            </a>
          </div>
        </div>
      </div>
    </main>

    <!-- Pied de page -->
    <footer class="border-t border-border px-page-margin md:px-gutter-xl py-gutter-md bg-surface">
      <span class="font-label text-label-sm text-muted-text">
        🔒 Connexion sécurisée · Google Auth · MFA obligatoire · Journal d’audit activé
      </span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
import { computed, ref } from 'vue';
import { navigateTo } from '#app';

definePageMeta({ layout: false, middleware: [] });

const authStore = useAuthStore();

const isLoading = computed(() => authStore.isLoading);
const authError = ref<string | null>(null);

async function loginWithGoogle() {
  authError.value = null;
  try {
    await authStore.loginWithGoogle();
    await navigateTo('/dashbord/decision');
  } catch (err: any) {
    if (err instanceof Error) {
      authError.value = err.message || 'Une erreur est survenue lors de la connexion avec Google.';
    } else {
      authError.value = 'Une erreur est survenue lors de la connexion avec Google.';
    }
  }
}
</script>