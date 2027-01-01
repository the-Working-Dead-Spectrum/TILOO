<template>
  <div class="page">
    <div class="page-head"><h1>Mon compte</h1><p>Votre compte parent et votre famille.</p></div>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <div class="cards">
      <div class="card">
        <h2>Compte familial</h2>
        <div class="row"><span>Adresse e-mail</span><b>{{ authStore.guardianEmail }}</b></div>
        <div v-if="data?.name" class="row"><span>Famille</span><b>{{ data.name }}</b></div>
        <div v-if="data" class="row"><span>Fuseau horaire</span><b>{{ data.timezone }}</b></div>
        <div class="actions">
          <button type="button" class="btn" @click="resetPassword">Changer le mot de passe</button>
          <button type="button" class="btn danger" @click="logout">Se déconnecter</button>
        </div>
        <p v-if="notice" role="status">{{ notice }}</p>
      </div>
      <div class="card">
        <h2>Bientôt disponible</h2>
        <p class="muted">Code PIN parent, invitation d’un co-parent, réglages de confidentialité et de notification, suppression du compte.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getFirebaseAuth } from '~/plugins/firebase.client';
import { useAuthStore } from '~/stores/auth';
import { parentApi } from '~/utils/api';
import { errorMessage } from '~/utils/errors';

const authStore = useAuthStore();
const { data, pending, error, refresh } = useResource(parentApi.family);
const notice = ref('');

async function resetPassword() {
  try {
    await sendPasswordResetEmail(getFirebaseAuth(), authStore.guardianEmail ?? '');
    notice.value = 'Un lien de réinitialisation a été envoyé à votre adresse.';
  } catch (err) {
    notice.value = errorMessage(err);
  }
}

async function logout() {
  await authStore.logout();
  await navigateTo('/');
}
</script>
