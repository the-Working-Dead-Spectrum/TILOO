<template>
  <default-layout
    page-title="Nouveau profil enfant"
    page-subtitle="Création de profil"
    page-icon="person_add"
    page-description="Créez le premier profil enfant pour commencer à utiliser TILOO."
  >
    <form @submit.prevent="handleCreate" class="max-w-lg space-y-gutter-lg">
      <div class="flex flex-col gap-gutter-xs">
        <label for="pseudonym" class="font-label text-label-sm text-on-surface">
          Pseudonyme de l&#39;enfant
        </label>
        <input
          id="pseudonym"
          v-model="form.pseudonym"
          type="text"
          placeholder="Ex. Léo, Chloé..."
          :class="{
            'border-error': errors.pseudonym,
            'focus:border-primary': !errors.pseudonym
          }"
          class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
          autocomplete="off"
          required
          maxlength="30"
        />
        <span v-if="errors.pseudonym" class="font-label text-label-sm text-error">
          {{ errors.pseudonym }}
        </span>
      </div>

      <div class="flex flex-col gap-gutter-xs">
        <label for="ageBand" class="font-label text-label-sm text-on-surface">
          Tranche d&#39;âge
        </label>
        <select
          id="ageBand"
          v-model="form.ageBand"
          class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0"
          required
        >
          <option value="3-5">3 à 5 ans (non lecteur)</option>
          <option value="6-9">6 à 9 ans (lecture en cours)</option>
          <option value="10-13">10 à 13 ans (lecture autonome)</option>
        </select>
      </div>

      <div class="flex flex-col gap-gutter-xs">
        <label for="language" class="font-label text-label-sm text-on-surface">
          Langue
        </label>
        <select
          id="language"
          v-model="form.language"
          class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0"
        >
          <option value="fr">Français</option>
          <option value="en">Anglais</option>
        </select>
      </div>

      <div class="bg-surface-container-low p-gutter-md rounded-lg border border-outline-variant/40">
        <h4 class="font-headline text-headline-sm text-on-surface mb-gutter-md">Réglages proposés selon l&#39;âge</h4>
        <div class="flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between gap-gutter-sm p-gutter-xs rounded-lg bg-surface-container-lowest">
            <div class="flex flex-col">
              <span class="font-label text-label-sm text-on-surface">Temps quotidien</span>
              <span class="font-mono text-mono-sm text-on-surface-variant">Selon l&#39;âge</span>
            </div>
            <span class="font-mono text-mono-sm text-on-surface">1h / jour</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm p-gutter-xs rounded-lg bg-surface-container-lowest">
            <div class="flex flex-col">
              <span class="font-label text-label-sm text-on-surface">Heure du coucher</span>
              <span class="font-mono text-mono-sm text-on-surface-variant">Selon l&#39;âge</span>
            </div>
            <span class="font-mono text-mono-sm text-on-surface">20:00</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm p-gutter-xs rounded-lg bg-surface-container-lowest">
            <div class="flex flex-col">
              <span class="font-label text-label-sm text-on-surface">Applications nouvelles</span>
              <span class="font-mono text-mono-sm text-on-surface-variant">Selon l&#39;âge</span>
            </div>
            <span class="font-mono text-mono-sm text-on-surface">Bloquées par défaut</span>
          </div>
        </div>
      </div>

      <div class="pt-gutter-md">
        <button
          type="submit"
          :disabled="isLoading"
          class="w-full min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:bg-outline-variant disabled:text-on-surface-variant transition-colors"
        >
          <span v-if="isLoading" class="flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">hourglass_empty</span>
            Création en cours...
          </span>
          <span v-else>Créer le profil</span>
        </button>
      </div>
    </form>
  </default-layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

const form = ref({
  pseudonym: '',
  ageBand: '6-9',
  language: 'fr'
});

const errors = ref({
  pseudonym: null as string | null
});

const isLoading = ref(false);

function validateForm(): boolean {
  errors.value.pseudonym = null;

  let valid = true;

  if (!form.value.pseudonym) {
    errors.value.pseudonym = 'Le pseudonyme est requis.';
    valid = false;
  } else if (form.value.pseudonym.length < 2) {
    errors.value.pseudonym = 'Le pseudonyme doit contenir au moins 2 caractères.';
    valid = false;
  }

  return valid;
}

async function handleCreate() {
  if (!validateForm()) {
    return;
  }

  isLoading.value = true;

  try {
    // TODO: Appel API de création de profil enfant
    // await childrenApi.create({ ...form.value })
    await navigateTo('/enfants');
  } catch (err: any) {
    errors.value.pseudonym = err.message || 'Une erreur est survenue lors de la création du profil.';
  } finally {
    isLoading.value = false;
  }
}
</script>
