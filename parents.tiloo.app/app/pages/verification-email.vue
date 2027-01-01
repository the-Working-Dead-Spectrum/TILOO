<template>
  <div class="auth-page otp min-h-screen flex items-center justify-center">
    <div class="text-center">
      <span class="material-symbols-outlined text-[48px]" aria-hidden="true">mark_email_unread</span>

      <template v-if="!email">
        <h1 class="text-headline-md">Adresse e-mail</h1>
        <p class="muted">Connectez-vous pour accéder à votre compte.</p>
        <NuxtLink to="/" class="btn solid">Se connecter</NuxtLink>
      </template>

      <template v-else>
        <h1 class="text-headline-md">Validez votre adresse e-mail</h1>
        <p v-if="sent">
          Un e-mail a été envoyé à votre courriel <strong>{{ email }}</strong>, veuillez le valider.
        </p>
        <p v-else>Votre adresse <strong>{{ email }}</strong> doit être validée.</p>
        <p class="muted">Pensez à vérifier le dossier des courriers indésirables.</p>

        <div v-if="error" class="alert" role="alert">{{ error }}</div>
        <div v-if="notice" class="muted" role="status">{{ notice }}</div>

        <div class="stack">
          <button type="button" class="btn solid" :disabled="busy" @click="check">J’ai validé mon adresse</button>
          <button type="button" class="btn" :disabled="busy || wait > 0" @click="resend">
            {{ wait > 0 ? `Renvoyer dans ${wait} s` : 'Renvoyer l’e-mail' }}
          </button>
          <button type="button" class="btn" @click="leave">Changer d’adresse ou se déconnecter</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useAuthStore, VERIFICATION_SENT_KEY } from '~/stores/auth';
import { errorMessage } from '~/utils/errors';
import { getFirebaseAuth } from '~/plugins/firebase.client';

definePageMeta({ layout: false });

const COOLDOWN_SECONDS = 60;
const authStore = useAuthStore();
const email = ref(getFirebaseAuth().currentUser?.email ?? '');
const sent = ref(false);
const busy = ref(false);
const wait = ref(0);
const error = ref('');
const notice = ref('');
let timer: ReturnType<typeof setInterval> | undefined;

const remaining = () => {
  const last = Number(sessionStorage.getItem(VERIFICATION_SENT_KEY) ?? 0);
  return Math.max(0, COOLDOWN_SECONDS - Math.floor((Date.now() - last) / 1000));
};

async function run(action: () => Promise<void>) {
  busy.value = true;
  error.value = '';
  notice.value = '';
  try {
    await action();
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    busy.value = false;
  }
}

const resend = () => run(async () => {
  await authStore.sendVerification();
  sent.value = true;
  wait.value = COOLDOWN_SECONDS;
});

const check = () => run(async () => {
  if (await authStore.confirmEmail()) {
    await navigateTo('/tableau-de-bord');
  } else {
    notice.value = 'Votre adresse n’est pas encore validée. Ouvrez le lien reçu par e-mail.';
  }
});

async function leave() {
  await authStore.logout();
  await navigateTo('/');
}

onMounted(async () => {
  if (!email.value) return;
  // Coming back from the e-mail link: activate without any further click.
  await run(async () => {
    if (await authStore.confirmEmail()) await navigateTo('/tableau-de-bord');
  });
  if (authStore.isActive) return;
  wait.value = remaining();
  if (sessionStorage.getItem(VERIFICATION_SENT_KEY)) sent.value = true;
  else await resend();
  timer = setInterval(() => { wait.value = remaining(); }, 1000);
});
onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.stack { display: grid; gap: 8px; margin-top: 20px; }
</style>
