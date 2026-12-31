<template>
  <div class="auth-page min-h-screen flex flex-col bg-background text-on-background">
    <!-- En-tête -->
    <header class="bg-background border-b border-outline-variant/60 px-page-margin md:px-gutter-xl py-gutter-lg flex items-center justify-between">
      <div class="flex items-center gap-gutter-sm">
        <div class="w-10 h-10 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[24px]" aria-hidden="true">family_restroom</span>
        </div>
        <div class="flex flex-col">
          <h1 class="font-title text-title-md text-on-surface">TILOO Parent</h1>
          <span class="font-label text-label-sm text-on-surface-variant">Centre de pilotage familial</span>
        </div>
      </div>
      <nav class="hidden md:flex items-center gap-gutter-md">
        <a
          href="/"
          class="px-gutter-md py-gutter-sm rounded-full border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors"
        >
          Retour à la connexion
        </a>
      </nav>
    </header>

    <!-- Contenu principal centré -->
    <main class="flex-1 flex items-center justify-center px-page-margin md:px-gutter-xl py-gutter-lg">
      <div class="w-full max-w-md">
        <!-- Carte mot de passe oublié -->
        <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
          <div class="text-center mb-gutter-xl">
            <h2 class="font-headline text-headline-md text-on-surface">Mot de passe oublié</h2>
            <p class="font-body text-body-md text-on-surface-variant mt-gutter-sm">
              Entrez votre adresse e-mail. Vous recevrez un lien de réinitialisation valable 30 minutes.
            </p>
          </div>

          <!-- Formulaire -->
          <form @submit.prevent="handleReset" class="space-y-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <label for="email" class="font-label text-label-sm text-on-surface">
                E-mail
              </label>
              <input
                id="email"
                v-model="resetForm.email"
                type="email"
                placeholder="parent@example.com"
                :class="{
                  'border-error': errors.email,
                  'focus:border-primary': !errors.email
                }"
                class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
                autocomplete="email"
                required
              />
              <span v-if="errors.email" class="font-label text-label-sm text-error">
                {{ errors.email }}
              </span>
            </div>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:bg-outline-variant disabled:text-on-surface-variant transition-colors"
            >
              <span v-if="isLoading" class="flex items-center gap-gutter-sm">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">hourglass_empty</span>
                Envoi en cours...
              </span>
              <span v-else>Envoyer le lien de réinitialisation</span>
            </button>
          </form>

          <!-- Message de succès -->
          <div v-if="resetSent" class="mt-gutter-md p-gutter-md rounded-lg bg-success text-on-success flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
            <span class="font-body text-body-md">
              Un lien de réinitialisation a été envoyé à {{ resetForm.email }} s'il existe dans notre base.
            </span>
          </div>

          <!-- Message d'erreur -->
          <div v-if="authError && !resetSent" class="mt-gutter-md p-gutter-md rounded-lg bg-error-container text-on-error-container flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
            <span class="font-body text-body-md">{{ authError }}</span>
          </div>
        </article>

        <!-- Lien vers la connexion -->
        <div class="mt-gutter-lg text-center">
          <span class="font-body text-body-md text-on-surface-variant">
            Vous vous souvenez de votre mot de passe ?{' '}
            <a href="/" class="font-label text-label-sm text-primary hover:text-primary-container transition-colors">
              Connectez-vous
            </a>
          </span>
        </div>
      </div>
    </main>

    <!-- Pied de page -->
    <footer class="border-t border-outline-variant/60 px-page-margin md:px-gutter-xl py-gutter-md bg-background">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm">
        <span class="font-label text-label-sm text-on-surface-variant">
          🔒 Connexion sécurisée · Vos données restent confidentielles
        </span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false });
import { ref, computed } from 'vue';
import { authApi, ApiError } from '~/utils/api';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getFirebaseAuth } from '~/plugins/firebase.client';

const resetForm = ref({
  email: ''
});

const isLoading = ref(false);
const resetSent = ref(false);
const authError = ref<string | null>(null);

const errors = ref({
  email: null as string | null
});

function validateForm(): boolean {
  errors.value.email = null;

  let valid = true;

  if (!resetForm.value.email) {
    errors.value.email = 'L\'e-mail est requis.';
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetForm.value.email)) {
    errors.value.email = 'Veuillez entrer une adresse e-mail valide.';
    valid = false;
  }

  return valid;
}

async function handleReset() {
  authError.value = null;

  if (!validateForm()) {
    return;
  }

  isLoading.value = true;

  try {
    // Appel API de réinitialisation de mot de passe
    await sendPasswordResetEmail(getFirebaseAuth(), resetForm.value.email);
    resetSent.value = true;
  } catch (err: any) {
    // Le lien est envoyé même si l'email n'existe pas (sécurité : pas de divulgation)
    if (err instanceof ApiError) {
      authError.value = err.detail || 'Une erreur est survenue.';
    } else {
      authError.value = 'Une erreur est survenue lors de l\'envoi du lien.';
    }
  } finally {
    isLoading.value = false;
  }
}
</script>
