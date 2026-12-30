<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Double authentification (MFA)</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Configurez la double authentification pour sécuriser votre compte administrateur.
          </p>
        </div>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <LoadingSkeleton variant="cards" :count="1" />
    </div>

    <div v-else-if="setupError" class="mt-gutter-md p-gutter-md rounded-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ setupError }}</span>
    </div>

    <div v-else-if="mfaEnabled" class="rounded-lg p-gutter-md bg-success-container text-on-success-container flex items-center gap-gutter-sm">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">check_circle</span>
      <span class="font-body text-body-md">La double authentification est activée sur votre compte.</span>
    </div>

    <div v-else>
      <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-ink mb-gutter-md">Configurer la MFA (TOTP)</h2>
        <p class="font-body text-body-md text-muted-text mb-gutter-lg">
          Scannez le QR code avec votre application d'authentification (Google Authenticator, Authy, etc.) puis saisissez le code à 6 chiffres pour activer la MFA.
        </p>

        <div v-if="qrCodeUrl" class="mb-gutter-lg">
          <div class="flex flex-col items-center">
            <img
              :src="qrCodeUrl"
              alt="QR Code MFA"
              class="w-64 h-64 border border-border rounded-md p-gutter-sm bg-surface"
            />
            <p class="font-label text-label-sm text-muted-text mt-gutter-sm">
              Clé secrète : <span class="font-mono text-body-sm text-ink">{{ secret }}</span>
            </p>
          </div>
        </div>

        <form @submit.prevent="handleVerify" class="space-y-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Code de vérification (6 chiffres)</label>
            <input
              v-model="verificationToken"
              type="text"
              placeholder="123456"
              maxlength="6"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-mono text-lg font-label focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            :disabled="verifying"
            class="px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
          >
            {{ verifying ? 'Vérification...' : 'Activer la MFA' }}
          </button>
        </form>

        <div v-if="verifyError" class="mt-gutter-md p-gutter-md rounded-md bg-error-container text-on-error-container">
          <span class="font-body text-body-md">{{ verifyError }}</span>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '~/stores/auth';
import { authApi, setMfaProof, ApiError } from '~/utils/api';
import QRCode from 'qrcode';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

const authStore = useAuthStore();

const qrCodeUrl = ref<string | null>(null);
const secret = ref<string | null>(null);
const verificationToken = ref('');
const verifying = ref(false);
const verifyError = ref<string | null>(null);
const setupError = ref<string | null>(null);
const mfaEnabled = ref(false);
const loading = ref(true);

function mapErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    switch (err.code) {
      case 'INVALID_TOKEN':
      case 'TOKEN_INVALID':
        return 'Code de vérification invalide.';
      case 'SETUP_EXPIRED':
      case 'MFA_SETUP_EXPIRED':
        return 'La configuration MFA a expiré. Veuillez recommencer la configuration.';
      default:
        return err.detail || 'Une erreur est survenue.';
    }
  }
  if (err instanceof Error) {
    return err.message || 'Erreur réseau. Veuillez réessayer.';
  }
  return 'Une erreur est survenue.';
}

onMounted(async () => {
  try {
    const guardianId = authStore.guardianId;
    const guardianEmail = authStore.guardianEmail;

    if (!guardianId || !guardianEmail) {
      setupError.value = 'Impossible d’identifier votre compte. Veuillez vous reconnecter.';
      return;
    }

    const userProfile = await authApi.profile();
    mfaEnabled.value = userProfile.mfaEnabled;

    if (!mfaEnabled.value) {
      const setupRes = await authApi.mfaSetup();
      qrCodeUrl.value = await QRCode.toDataURL(setupRes.qrCodeUrl);
      secret.value = setupRes.secret;
    }
  } catch (e) {
    setupError.value = mapErrorMessage(e);
  } finally {
    loading.value = false;
  }
});

async function handleVerify() {
  verifying.value = true;
  verifyError.value = null;

  if (!secret.value) {
    verifyError.value = 'Données de configuration manquantes. Veuillez recommencer la configuration.';
    verifying.value = false;
    return;
  }

  try {
    const result = await authApi.mfaEnable({
      token: verificationToken.value,
    });
    mfaEnabled.value = true;
    setMfaProof(result.proof, result.expiresAt);
    if (authStore.guardian) authStore.guardian.mfaEnabled = true;
    verificationToken.value = '';
  } catch (e) {
    verifyError.value = mapErrorMessage(e);
  } finally {
    verifying.value = false;
  }
}
</script>