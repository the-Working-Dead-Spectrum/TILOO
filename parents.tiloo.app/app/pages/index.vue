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
          href="/inscription"
          class="px-gutter-md py-gutter-sm rounded-full border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors"
        >
          Créer un compte
        </a>
      </nav>
    </header>

    <!-- Contenu principal centré -->
    <main class="flex-1 flex items-center justify-center px-page-margin md:px-gutter-xl py-gutter-lg">
      <div class="w-full max-w-md">
        <!-- Carte de connexion -->
        <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
          <div class="text-center mb-gutter-xl">
            <h2 class="font-headline text-headline-md text-on-surface">Connexion</h2>
            <p class="font-body text-body-md text-on-surface-variant mt-gutter-sm">
              Protégez le temps d'écran de vos enfants en famille.
            </p>
          </div>

          <!-- Formulaire de connexion -->
          <form @submit.prevent="handleLogin" class="space-y-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <label for="email" class="font-label text-label-sm text-on-surface">
                E-mail
              </label>
              <input
                id="email"
                v-model="loginForm.email"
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
              <div class="flex items-center justify-between">
                <label for="password" class="font-label text-label-sm text-on-surface">
                  Mot de passe
                </label>
                <button
                  type="button"
                  @click="togglePasswordVisibility"
                  class="text-label-sm font-label text-primary hover:text-primary-container transition-colors"
                  :aria-label="passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                >
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {{ passwordVisible ? 'visibility_off' : 'visibility' }}
                  </span>
                </button>
              </div>
              <input
                id="password"
                v-model="loginForm.password"
                :type="passwordVisible ? 'text' : 'password'"
                placeholder="••••••••••"
                :class="{
                  'border-error': errors.password,
                  'focus:border-primary': !errors.password
                }"
                class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
                autocomplete="current-password"
                required
              />
              <span v-if="errors.password" class="font-label text-label-sm text-error">
                {{ errors.password }}
              </span>
            </div>

            <div class="flex items-center gap-gutter-sm">
              <input
                id="remember"
                type="checkbox"
                v-model="loginForm.rememberMe"
                class="w-5 h-5 rounded border-outline-variant text-primary bg-surface-container-low focus:ring-0"
              />
              <label for="remember" class="font-label text-label-sm text-on-surface-variant cursor-pointer">
                Se souvenir de moi
              </label>
            </div>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:bg-outline-variant disabled:text-on-surface-variant transition-colors"
            >
              <span v-if="isLoading" class="flex items-center gap-gutter-sm">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">hourglass_empty</span>
                Connexion en cours...
              </span>
              <span v-else>Connexion</span>
            </button>
          </form>

          <!-- Message d'erreur global -->
          <div v-if="authError" class="mt-gutter-md p-gutter-md rounded-lg bg-error-container text-on-error-container flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
            <span class="font-body text-body-md">{{ authError }}</span>
          </div>

          <!-- Séparateur -->
          <div class="mt-gutter-lg mb-gutter-lg relative">
            <div class="absolute inset-0 flex items-center">
              <span class="w-full border-t border-outline-variant/60"></span>
            </div>
            <span class="bg-surface-container-lowest px-gutter-md text-label-sm font-label text-on-surface-variant">
              ou
            </span>
          </div>

          <!-- Connexion Google -->
          <button
            @click="loginWithGoogle"
            :disabled="isLoading"
            class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-lg flex items-center justify-center gap-gutter-sm hover:bg-surface-container-low transition-colors"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
            Connexion avec Google
          </button>
        </article>

        <!-- Liens secondaires -->
        <div class="mt-gutter-lg text-center space-y-gutter-sm">
          <a
            href="/mot-de-passe-oublie"
            class="font-label text-label-sm text-primary hover:text-primary-container transition-colors"
          >
            Mot de passe oublié ?
          </a>
          <div class="font-body text-body-md text-on-surface-variant">
            Nouveau ici ?{' '}
            <a href="/inscription" class="font-label text-label-sm text-primary hover:text-primary-container transition-colors">
              Créez un compte
            </a>
          </div>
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

definePageMeta({ layout: false });

const authStore = useAuthStore();

const loginForm = ref({
  email: '',
  password: '',
  rememberMe: false
});

const passwordVisible = ref(false);
const isLoading = computed(() => authStore.isLoading);
const authError = ref<string | null>(null);

const errors = ref({
  email: null as string | null,
  password: null as string | null
});

function togglePasswordVisibility() {
  passwordVisible.value = !passwordVisible.value;
}

function validateForm(): boolean {
  errors.value.email = null;
  errors.value.password = null;

  let valid = true;

  if (!loginForm.value.email) {
    errors.value.email = 'L\'e-mail est requis.';
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.value.email)) {
    errors.value.email = 'Veuillez entrer une adresse e-mail valide.';
    valid = false;
  }

  if (!loginForm.value.password) {
    errors.value.password = 'Le mot de passe est requis.';
    valid = false;
  } else if (loginForm.value.password.length < 10) {
    errors.value.password = 'Le mot de passe doit contenir au moins 10 caractères.';
    valid = false;
  }

  return valid;
}

async function handleLogin() {
  authError.value = null;

  if (!validateForm()) {
    return;
  }

  try {
    await authStore.login(loginForm.value.email, loginForm.value.password);
    await navigateTo('/tableau-de-bord');
  } catch (err: any) {
    if (err instanceof Error && 'code' in err && err.code === 'ACCOUNT_PENDING_VERIFICATION') {
      await navigateTo('/verification-otp');
      return;
    }
    if (err instanceof Error) {
      authError.value = err.message || 'Une erreur est survenue lors de la connexion.';
    } else {
      authError.value = 'Une erreur est survenue lors de la connexion.';
    }
  }
}

async function loginWithGoogle() {
  authError.value = null;
  try {
    await authStore.loginWithGoogle();
    await navigateTo('/tableau-de-bord');
  } catch (err: any) {
    if (err instanceof Error && 'code' in err && err.code === 'ACCOUNT_PENDING_VERIFICATION') {
      await navigateTo('/verification-otp');
      return;
    }
    if (err instanceof Error) {
      authError.value = err.message || 'Une erreur est survenue lors de la connexion avec Google.';
    } else {
      authError.value = 'Une erreur est survenue lors de la connexion avec Google.';
    }
  }
}
</script>
