<template>
  <main class="min-h-screen flex items-center justify-center bg-background px-page-margin">
    <section class="w-full max-w-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl">
      <h1 class="font-headline text-headline-md text-on-surface">Vérification en deux étapes</h1>
      <p class="mt-gutter-sm font-body text-body-md text-on-surface-variant">
        Saisissez le code à six chiffres de votre application d’authentification.
      </p>

      <form class="mt-gutter-lg space-y-gutter-md" @submit.prevent="verifyCode">
        <label for="mfa-code" class="block font-label text-label-sm text-on-surface">
          Code de vérification
        </label>
        <input
          id="mfa-code"
          v-model="token"
          inputmode="numeric"
          autocomplete="one-time-code"
          pattern="[0-9]{6}"
          maxlength="6"
          required
          class="w-full min-h-[44px] rounded-md border border-outline-variant bg-surface-container-low px-gutter-md text-on-surface"
        />
        <p v-if="error" role="alert" class="font-body text-body-sm text-error">{{ error }}</p>
        <button
          type="submit"
          :disabled="loading"
          class="w-full min-h-[44px] rounded-full bg-primary px-gutter-lg font-label text-label-lg text-on-primary disabled:opacity-60"
        >
          {{ loading ? 'Vérification…' : 'Vérifier et continuer' }}
        </button>
      </form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { authApi, setMfaProof, ApiError } from '~/utils/api';

const route = useRoute();
const token = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

function getRedirectPath(): string {
  const requested = route.query.redirect;
  return typeof requested === 'string' &&
    requested.startsWith('/dashbord/') &&
    !requested.startsWith('//')
    ? requested
    : '/dashbord/decision';
}

async function verifyCode() {
  loading.value = true;
  error.value = null;
  try {
    const result = await authApi.mfaVerify({ token: token.value });
    if (!result.valid || !result.proof || !result.expiresAt) {
      error.value = 'Code invalide. Vérifiez-le puis réessayez.';
      return;
    }
    setMfaProof(result.proof, result.expiresAt);
    await navigateTo(getRedirectPath());
  } catch (cause) {
    error.value = cause instanceof ApiError
      ? cause.message
      : 'La vérification a échoué. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
}
</script>
