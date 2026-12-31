<template>
  <div class="auth-page otp min-h-screen flex flex-col items-center justify-center bg-canvas text-ink">
    <div class="text-center">
      <div class="w-24 h-24 rounded-full bg-surface-container-low flex items-center justify-center mx-auto mb-gutter-lg">
        <span class="material-symbols-outlined text-[48px] text-brand-teal" aria-hidden="true">email</span>
      </div>

      <h1 v-if="activated" class="font-headline text-headline-lg text-ink mb-gutter-sm">
        Compte activé
      </h1>
      <h1 v-else-if="magicLinkMode" class="font-headline text-headline-lg text-ink mb-gutter-sm">
        Activation du compte
      </h1>
      <h1 v-else class="font-headline text-headline-lg text-ink mb-gutter-sm">
        Validez votre adresse e-mail
      </h1>

      <p v-if="activated" class="font-body text-body-md text-muted-text mb-gutter-lg">
        Votre adresse e-mail a été confirmée. Votre compte est maintenant activé.
      </p>
      <p v-else-if="magicLinkMode" class="font-body text-body-md text-muted-text mb-gutter-lg">
        Votre adresse e-mail a été confirmée par le lien magique. Cliquez sur "Activer mon compte"
        pour finaliser l'activation de votre espace parent TILOO.
      </p>
      <p v-else-if="otpSent" class="font-body text-body-md text-muted-text mb-gutter-lg">
        Un code de validation à 6 chiffres a été envoyé à votre adresse e-mail.
        Saisissez-le ci-dessous pour activer votre compte.
      </p>
      <p v-else class="font-body text-body-md text-muted-text mb-gutter-lg">
        Préparation du code de validation... Si rien ne vous arrive, cliquez sur
        "Renvoyer le code" ci-dessous.
      </p>

      <div v-if="sendError" class="p-gutter-md mb-gutter-md rounded-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ sendError }}</span>
      </div>

      <!-- Code OTP (si pas encore activé et pas en mode magic link) -->
      <div v-if="!activated && !magicLinkMode" class="w-full max-w-md space-y-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <label class="font-label text-label-sm text-ink">Code à 6 chiffres</label>
          <input
            v-model="otpCode"
            type="text"
            pattern="[0-9]{6}"
            maxlength="6"
            inputmode="numeric"
            class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-mono text-lg font-label text-center focus:outline-none focus:ring-0 transition-colors"
            placeholder="123456"
          />
        </div>

        <div v-if="verifyError" class="p-gutter-md rounded-md bg-error-container text-on-error-container">
          <span class="font-body text-body-md">{{ verifyError }}</span>
        </div>

        <button
          @click="handleVerify"
          :disabled="verifying || !otpCode"
          class="w-full min-h-[44px] px-gutter-lg rounded-md bg-brand-teal text-on-primary font-label text-label-lg hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
        >
          {{ verifying ? 'Vérification...' : 'Activer mon compte' }}
        </button>

        <p class="mt-gutter-md">
          <button
            @click="resendOtp"
            class="text-label-sm font-label text-brand-teal hover:text-brand-teal transition-colors"
          >
            Renvoyer le code
          </button>
        </p>
      </div>

      <!-- Activation directe (magic link) -->
      <div v-if="!activated && magicLinkMode" class="w-full max-w-md space-y-gutter-md">
        <button
          @click="activateFromMagicLink"
          :disabled="activating"
          class="w-full min-h-[44px] px-gutter-lg rounded-md bg-brand-teal text-on-primary font-label text-label-lg hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
        >
          {{ activating ? 'Activation en cours...' : 'Activer mon compte' }}
        </button>
        <div v-if="activateError" class="p-gutter-md rounded-md bg-error-container text-on-error-container">
          <span class="font-body text-body-md">{{ activateError }}</span>
        </div>
        <p class="mt-gutter-md text-center">
          <button
            @click="resendOtp"
            class="text-label-sm font-label text-brand-teal hover:text-brand-teal transition-colors"
          >
            Renvoyer le lien de vérification
          </button>
        </p>
      </div>

      <!-- Succès -->
      <div v-if="activated" class="w-full max-w-md text-center py-gutter-lg">
        <div class="flex items-center justify-center gap-gutter-sm mb-gutter-md">
          <span class="material-symbols-outlined text-[24px] text-success" aria-hidden="true">check_circle</span>
          <span class="font-label text-label-sm text-success">Compte activé</span>
        </div>
        <p class="font-body text-body-md text-muted-text mb-gutter-lg">
          Votre compte est maintenant activé. Vous pouvez accéder au tableau de bord.
        </p>
        <button
          @click="goToDashboard"
          class="px-gutter-lg py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors"
        >
          Aller au tableau de bord
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false });
import { useAuthStore } from '~/stores/auth';
import { ref, computed, onMounted } from 'vue';
import { navigateTo, useRoute } from '#app';
import { authApi, ApiError } from '~/utils/api';

const authStore = useAuthStore();

const route = useRoute();
const otpCode = ref('');
const verifying = ref(false);
const activating = ref(false);
const verifyError = ref<string | null>(null);
const activateError = ref<string | null>(null);
const sendError = ref<string | null>(null);
const otpSent = ref(false);
const activated = ref(false);

const magicLinkMode = computed(() =>
  route.query.from === 'magic-link' || route.query.activated === 'true'
);

onMounted(async () => {
  // Si on arrive depuis un magic link, essayer l'activation directe
  if (magicLinkMode.value) {
    await activateFromMagicLink();
    return;
  }
  // Envoyer le code automatiquement à l'arrivée sur la page (inscription,
  // connexion d'un compte non activé, ou accès direct) pour qu'un e-mail
  // soit bien déclenché à la création/du chargement du compte.
  await sendOtp();
});

const OTP_SENT_KEY = 'tiloo:otp-sent-at';
const OTP_SENT_TTL_MS = 60_000;

function recentlySent(): boolean {
  try {
    const last = Number(sessionStorage.getItem(OTP_SENT_KEY) ?? 0);
    return Date.now() - last < OTP_SENT_TTL_MS;
  } catch {
    return false;
  }
}

async function sendOtp(force = false) {
  sendError.value = null;
  // Éviter un second envoi immédiat au rafraîchissement de la page
  // (le code déjà envoyé reste valide).
  if (!force && recentlySent()) {
    otpSent.value = true;
    return;
  }
  try {
    await authApi.sendParentOtp();
    otpSent.value = true;
    try {
      sessionStorage.setItem(OTP_SENT_KEY, String(Date.now()));
    } catch {
      // sessionStorage indisponible: l'envoi a tout de même eu lieu.
    }
  } catch (e: any) {
    if (e instanceof ApiError && e.status === 401) {
      sendError.value = "Votre session a expiré. Veuillez vous reconnecter pour recevoir un nouveau code.";
    } else if (e instanceof ApiError && e.code === 'OTP_SEND_FAILED') {
      sendError.value = `${e.message} (limite de débit Supabase ou SMTP non configuré : réessayez dans quelques minutes).`;
    } else {
      sendError.value = e?.message || "Impossible d'envoyer le code. Veuillez cliquer sur 'Renvoyer le code'.";
    }
  }
}

async function activateFromMagicLink() {
  activating.value = true;
  activateError.value = null;
  try {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const query = new URLSearchParams(window.location.search);
    const accessToken = hash.get('access_token') ?? query.get('access_token');

    if (!accessToken) {
      activateError.value = "Lien de validation invalide ou expiré. Veuillez renvoyer le code.";
      activating.value = false;
      return;
    }

    // Tenter d'abord de récupérer le profil pour voir si déjà activé
    try {
      const profile = await authApi.profile();
      if (profile.status === 'active') {
        activated.value = true;
        return;
      }
    } catch {
      // Profil non accessible, on tente l'activation directe
    }

    // Activation directe (email déjà confirmé par le magic link)
    await authApi.activateParent(accessToken);
    activated.value = true;
  } catch (e: any) {
    activateError.value = e?.message || 'Impossible d\'activer le compte. Veuillez saisir le code envoyé par e-mail.';
  } finally {
    activating.value = false;
  }
}

async function handleVerify() {
  if (!otpCode.value.trim()) return;
  verifying.value = true;
  verifyError.value = null;

  try {
    await authApi.verifyParentOtp({ token: otpCode.value });
    activated.value = true;
  } catch (e: any) {
    verifyError.value = e?.message || 'Code invalide ou expiré.';
  } finally {
    verifying.value = false;
  }
}

async function resendOtp() {
  verifyError.value = null;
  activateError.value = null;
  await sendOtp(true);
  if (sendError.value) {
    verifyError.value = sendError.value;
  }
}

function goToDashboard() {
  navigateTo('/tableau-de-bord');
}
</script>
