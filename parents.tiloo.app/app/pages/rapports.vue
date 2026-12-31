<template>
  <div class="page">
    <div class="page-head"><h1>Rapports</h1><p>Temps d’écran par enfant.</p></div>
    <DataState :pending="pending" :error="error" @retry="refresh" />
    <p v-if="data && !data.children.length" class="card">Créez un profil enfant pour obtenir des rapports.</p>
    <template v-if="data && selected">
      <label class="period">Enfant
        <select v-model="selected"><option v-for="c in data.children" :key="c.id" :value="c.id">{{ c.pseudonym }}</option></select>
      </label>
      <ChildReport :child-id="selected" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { parentApi } from '~/utils/api';

const { data, pending, error, refresh } = useResource(parentApi.dashboard);
const selected = ref('');
watch(data, (value) => { selected.value = value?.children[0]?.id ?? ''; });
</script>
