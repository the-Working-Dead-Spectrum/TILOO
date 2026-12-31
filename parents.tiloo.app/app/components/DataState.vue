<template>
  <div v-if="pending" class="card muted" role="status">Chargement...</div>
  <div v-if="error" class="alert" role="alert">
    {{ error }} <button type="button" class="btn" @click="$emit('retry')">Réessayer</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ pending: boolean; error: string }>();
defineEmits<{ retry: [] }>();
</script>
