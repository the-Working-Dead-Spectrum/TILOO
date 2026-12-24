<template>
  <default-layout
    page-title="Appareils"
    page-subtitle="Gestion des appareils"
    page-icon="devices"
    page-description="Associez, configurez et surveillez les appareils de votre famille."
  >
    <!-- Bandeau association -->
    <div class="mb-gutter-lg p-gutter-md rounded-lg bg-primary text-on-primary flex items-center gap-gutter-md">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">qr_code</span>
      <div class="flex flex-col">
        <span class="font-label text-label-lg text-on-primary">Nouvel appareil à associer</span>
        <span class="font-body text-body-sm text-on-primary">Générez un QR code valable 10 minutes</span>
      </div>
      <button
        type="button"
        class="px-gutter-md py-gutter-xs rounded-full bg-surface-container-low text-primary font-label text-label-sm"
      >
        Générer un code
      </button>
    </div>

    <!-- Liste des appareils -->
    <div v-if="devices.length > 0" class="space-y-gutter-sm">
      <div
        v-for="device in devices"
        :key="device.id"
        class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
      >
        <div class="flex items-center gap-gutter-md flex-1">
          <div class="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px] text-on-surface" aria-hidden="true">
              {{ device.type === 'tablet' ? 'tablet_android' : 'phone_android' }}
            </span>
          </div>
          <div class="flex flex-col">
            <span class="font-body text-body-md text-on-surface">{{ device.name }}</span>
            <span class="font-label text-label-xs text-on-surface-variant">{{ device.model }}</span>
          </div>
        </div>

        <div class="flex flex-col items-end gap-gutter-xs">
          <span
            :class="[
              'px-gutter-sm py-gutter-xs rounded-full text-label-xs font-label',
              device.isOnline ? 'bg-success text-on-success' : 'bg-outline-variant text-on-surface-variant'
            ]"
          >
            {{ device.isOnline ? 'En ligne' : 'Hors ligne' }}
          </span>
          <span class="font-label text-label-xs text-on-surface-variant">
            Dernière sync : {{ device.lastSync }}
          </span>
        </div>

        <div class="flex items-center gap-gutter-sm">
          <button
            type="button"
            class="text-label-sm font-label text-primary hover:text-primary-container transition-colors"
          >
            Configurer
          </button>
          <button
            type="button"
            class="text-label-sm font-label text-error hover:text-error-container transition-colors"
          >
            Retirer
          </button>
        </div>
      </div>
    </div>

    <!-- État vide -->
    <div v-else class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
      <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">devices</span>
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucun appareil associé</h3>
      <p class="font-body text-body-md text-on-surface-variant mb-gutter-lg">
        Installez TILOO sur l&#39;appareil de votre enfant et associez-le avec le QR code.
      </p>
      <button
        type="button"
        class="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg"
      >
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">qr_code</span>
        <span>Générer un code d&#39;association</span>
      </button>
    </div>
  </default-layout>
</template>

<script setup lang="ts">
const devices = [
  { id: 'dev-1', name: 'Tablette famille', model: 'Tecno Spark 8', type: 'tablet', isOnline: true, lastSync: 'Il y a 15 min' },
  { id: 'dev-2', name: 'Smartphone enfant', model: 'Infinix Hot 12', type: 'phone', isOnline: false, lastSync: 'Il y a 2h' }
];
</script>
