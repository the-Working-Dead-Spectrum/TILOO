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
          Déjà un compte ? Se connecter
        </a>
      </nav>
    </header>

    <!-- Contenu principal centré -->
    <main class="flex-1 flex items-center justify-center px-page-margin md:px-gutter-xl py-gutter-lg">
      <div class="w-full max-w-md">
        <!-- Carte d'inscription -->
        <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
          <div class="text-center mb-gutter-xl">
            <h2 class="font-headline text-headline-md text-on-surface">Créer votre compte</h2>
            <p class="font-body text-body-md text-on-surface-variant mt-gutter-sm">
              Rejoignez TILOO pour protéger et accompagner vos enfants.
            </p>
          </div>

          <!-- Formulaire d'inscription -->
          <form @submit.prevent="handleRegister" class="space-y-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <label for="email" class="font-label text-label-sm text-on-surface">
                E-mail
              </label>
              <input
                id="email"
                v-model="registerForm.email"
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

            <div class="flex flex-col gap-gutter-xs">
              <label for="password" class="font-label text-label-sm text-on-surface">
                Mot de passe
              </label>
              <div class="relative">
                <input
                  id="password"
                  v-model="registerForm.password"
                  :type="passwordVisible ? 'text' : 'password'"
                  placeholder="••••••••••"
                  :class="{
                    'border-error': errors.password,
                    'focus:border-primary': !errors.password
                  }"
                  class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors pr-gutter-xl"
                  autocomplete="new-password"
                  required
                />
                <button
                  type="button"
                  @click="togglePasswordVisibility"
                  class="absolute right-gutter-md top-1/2 -translate-y-1/2 text-label-sm font-label text-primary hover:text-primary-container transition-colors"
                  :aria-label="passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                >
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {{ passwordVisible ? 'visibility_off' : 'visibility' }}
                  </span>
                </button>
              </div>
              <span v-if="errors.password" class="font-label text-label-sm text-error">
                {{ errors.password }}
              </span>
              <p class="font-label text-label-sm text-on-surface-variant mt-gutter-xs">
                Au moins 10 caractères
              </p>
            </div>

            <div class="flex flex-col gap-gutter-xs">
              <label for="confirmPassword" class="font-label text-label-sm text-on-surface">
                Confirmer le mot de passe
              </label>
              <input
                id="confirmPassword"
                v-model="registerForm.confirmPassword"
                :type="confirmPasswordVisible ? 'text' : 'password'"
                placeholder="••••••••••"
                :class="{
                  'border-error': errors.confirmPassword,
                  'focus:border-primary': !errors.confirmPassword
                }"
                class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors pr-gutter-xl"
                autocomplete="new-password"
                required
              />
              <button
                type="button"
                @click="toggleConfirmPasswordVisibility"
                class="absolute right-gutter-md top-1/2 -translate-y-1/2 text-label-sm font-label text-primary hover:text-primary-container transition-colors"
                :aria-label="confirmPasswordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              >
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {{ confirmPasswordVisible ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
              <span v-if="errors.confirmPassword" class="font-label text-label-sm text-error">
                {{ errors.confirmPassword }}
              </span>
            </div>

            <div class="flex items-center gap-gutter-sm mb-gutter-sm">
              <input
                id="terms"
                type="checkbox"
                v-model="registerForm.acceptTerms"
                class="w-5 h-5 rounded border-outline-variant text-primary bg-surface-container-low focus:ring-0"
                required
              />
              <label for="terms" class="font-body text-body-sm text-on-surface-variant cursor-pointer">
                J'accepte les <a href="#" class="text-primary hover:text-primary-container transition-colors">conditions d'utilisation</a> et la <a href="#" class="text-primary hover:text-primary-container transition-colors">politique de confidentialité</a>
              </label>
            </div>
            <span v-if="errors.terms" class="font-label text-label-sm text-error">
              {{ errors.terms }}
            </span>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:bg-outline-variant disabled:text-on-surface-variant transition-colors"
            >
              <span v-if="isLoading" class="flex items-center gap-gutter-sm">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">hourglass_empty</span>
                Création du compte...
              </span>
              <span v-else>Créer mon compte</span>
            </button>

            <!-- Séparateur -->
            <div class="mt-gutter-lg mb-gutter-lg relative">
              <div class="absolute inset-0 flex items-center">
                <span class="w-full border-t border-outline-variant/60"></span>
              </div>
              <span class="bg-surface-container-lowest px-gutter-md text-label-sm font-label text-on-surface-variant">
                ou
              </span>
            </div>

            <!-- Inscription avec Google -->
            <button type="button"
              @click="registerWithGoogle"
              :disabled="isGoogleLoading || isLoading"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-lg flex items-center justify-center gap-gutter-sm hover:bg-surface-container-low transition-colors disabled:opacity-60"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
              S'inscrire avec Google
            </button>
          </form>

          <!-- Message d'erreur global -->
          <div v-if="authError" class="mt-gutter-md p-gutter-md rounded-lg bg-error-container text-on-error-container flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
            <span class="font-body text-body-md">{{ authError }}</span>
          </div>
        </article>

        <!-- Lien vers la connexion -->
        <div class="mt-gutter-lg text-center">
          <span class="font-body text-body-md text-on-surface-variant">
            Déjà un compte ?{' '}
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
        <div class="flex items-center gap-gutter-md">
          <a href="#" class="font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors">Aide</a>
          <a href="#" class="font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors">Confidentialité</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
import { ref, computed } from 'vue';

const authStore = useAuthStore();

definePageMeta({ layout: false });

const registerForm = ref({
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false
});

const passwordVisible = ref(false);
const confirmPasswordVisible = ref(false);
const isLoading = computed(() => authStore.isLoading);
const authError = ref<string | null>(null);
const isGoogleLoading = ref(false);

const errors = ref({
  email: null as string | null,
  password: null as string | null,
  confirmPassword: null as string | null,
  terms: null as string | null
});

function togglePasswordVisibility() {
  passwordVisible.value = !passwordVisible.value;
}

function toggleConfirmPasswordVisibility() {
  confirmPasswordVisible.value = !confirmPasswordVisible.value;
}

function validateForm(): boolean {
  errors.value.email = null;
  errors.value.password = null;
  errors.value.confirmPassword = null;
  errors.value.terms = null;

  let valid = true;

  if (!registerForm.value.email) {
    errors.value.email = 'L\'e-mail est requis.';
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.value.email)) {
    errors.value.email = 'Veuillez entrer une adresse e-mail valide.';
    valid = false;
  }

  if (!registerForm.value.password) {
    errors.value.password = 'Le mot de passe est requis.';
    valid = false;
  } else if (registerForm.value.password.length < 10) {
    errors.value.password = 'Le mot de passe doit contenir au moins 10 caractères.';
    valid = false;
  }

  if (!registerForm.value.confirmPassword) {
    errors.value.confirmPassword = 'Veuillez confirmer votre mot de passe.';
    valid = false;
  } else if (registerForm.value.confirmPassword !== registerForm.value.password) {
    errors.value.confirmPassword = 'Les mots de passe ne correspondent pas.';
    valid = false;
  }

  if (!registerForm.value.acceptTerms) {
    errors.value.terms = 'Vous devez accepter les conditions d\'utilisation.';
    valid = false;
  }

  return valid;
}

async function handleRegister() {
  authError.value = null;

  if (!validateForm()) {
    return;
  }

  try {
    await authStore.register(registerForm.value.email, registerForm.value.password);
    await navigateTo('/verification-otp');
  } catch (err: any) {
    if (err instanceof Error && 'code' in err && err.code === 'ACCOUNT_PENDING_VERIFICATION') {
      await navigateTo('/verification-otp');
      return;
    }
    if (err instanceof Error) {
      authError.value = err.message || 'Une erreur est survenue lors de la création du compte.';
    } else {
      authError.value = 'Une erreur est survenue lors de la création du compte.';
    }
  }
}

async function registerWithGoogle() {
  authError.value = null;
  isGoogleLoading.value = true;

  try {
    await authStore.loginWithGoogle();
    if (authStore.guardian && !authStore.guardian.isActive) {
      await navigateTo('/verification-otp');
    } else {
      await navigateTo('/tableau-de-bord');
    }
  } catch (err: any) {
    if (err instanceof Error && 'code' in err && err.code === 'ACCOUNT_PENDING_VERIFICATION') {
      await navigateTo('/verification-otp');
      return;
    }
    if (err instanceof Error) {
      authError.value = err.message || 'Une erreur est survenue lors de l\'inscription avec Google.';
    } else {
      authError.value = 'Une erreur est survenue lors de l\'inscription avec Google.';
    }
  } finally {
    isGoogleLoading.value = false;
  }
}
</script>
