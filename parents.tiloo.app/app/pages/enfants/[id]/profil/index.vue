<template>
  <div>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <form v-if="data" class="stack" @submit.prevent="save">
      <label>Pseudonyme<input v-model.trim="form.pseudonym" required minlength="2" maxlength="30" /></label>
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
      <button type="submit" class="btn solid" :disabled="busy">Enregistrer</button>
      <button type="button" class="btn danger" :disabled="busy" @click="toggle">
        {{ data.isActive ? 'Désactiver le profil' : 'Réactiver le profil' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { parentApi } from '~/utils/api';

const childId = String(useRoute().params.id);
const { data, pending, busy, error, refresh, run } = useResource(() => parentApi.child(childId));

const form = ref({ pseudonym: '', ageBand: '6-9', language: 'fr' });
watch(data, (child) => {
  if (child) form.value = { pseudonym: child.pseudonym, ageBand: child.ageBand, language: child.language };
});

const save = () => run(() => parentApi.updateChild(childId, form.value));
const toggle = () => run(() => parentApi.updateChild(childId, { isActive: !data.value?.isActive }));
</script>
