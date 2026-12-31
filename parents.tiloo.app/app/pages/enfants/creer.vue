<template>
  <div class="page">
    <div class="page-head"><h1>Nouveau profil enfant</h1><p>Indiquez un pseudonyme, sans nom de famille.</p></div>
    <form class="stack" @submit.prevent="create">
      <label>Pseudonyme
        <input v-model.trim="form.pseudonym" required minlength="2" maxlength="30" autocomplete="off" />
      </label>
      <label>Tranche d’âge
        <select v-model="form.ageBand">
          <option value="3-5">3 à 5 ans</option>
          <option value="6-9">6 à 9 ans</option>
          <option value="10-13">10 à 13 ans</option>
        </select>
      </label>
      <label>Langue
        <select v-model="form.language"><option value="fr">Français</option><option value="en">Anglais</option></select>
      </label>
      <label>Limite quotidienne (minutes)
        <input v-model.number="form.dailyLimitMinutes" type="number" min="1" max="1440" required />
      </label>
      <div v-if="error" class="alert" role="alert">{{ error }}</div>
      <button type="submit" class="btn solid" :disabled="busy">{{ busy ? 'Création...' : 'Créer le profil' }}</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { parentApi } from '~/utils/api';
import { errorMessage } from '~/utils/errors';

const form = ref({ pseudonym: '', ageBand: '6-9', language: 'fr', dailyLimitMinutes: 60 });
const busy = ref(false);
const error = ref('');

async function create() {
  busy.value = true;
  error.value = '';
  try {
    await parentApi.createChild(form.value);
    await navigateTo('/enfants');
  } catch (err) {
    error.value = errorMessage(err, 'La création du profil a échoué.');
  } finally {
    busy.value = false;
  }
}
</script>
