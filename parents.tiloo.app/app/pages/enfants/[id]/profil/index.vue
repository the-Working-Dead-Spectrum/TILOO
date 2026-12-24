<template>
  <section class="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
    <!-- Informations du profil -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
      <div class="flex items-center gap-gutter-md">
        <div class="w-16 h-16 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[28px]" aria-hidden="true">child_care</span>
        </div>
        <div class="flex flex-col">
          <h2 class="font-headline text-headline-md text-on-surface">{{ childPseudonym }}</h2>
          <span class="font-label text-label-sm text-on-surface-variant">Profil enfant</span>
        </div>
      </div>

      <div class="p-gutter-md rounded-lg bg-surface-container-low flex flex-col gap-gutter-sm">
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Pseudonyme</span>
          <span class="font-label text-label-lg text-on-surface">{{ childPseudonym }}</span>
        </div>
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Tranche d&#39;âge</span>
          <span class="font-label text-label-lg text-on-surface">{{ ageBand }}</span>
        </div>
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Langue</span>
          <span class="font-label text-label-lg text-on-surface">Français</span>
        </div>
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Code de profil</span>
          <span class="font-mono text-mono-md text-on-surface">{{ profileCode }}</span>
        </div>
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Statut</span>
          <span
            class="px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-label text-label-sm"
          >
            Actif
          </span>
        </div>
      </div>

      <div class="flex flex-col gap-gutter-sm">
        <button
          type="button"
          class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
          <span>Modifier le profil</span>
        </button>
        <button
          type="button"
          class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">vpn_key</span>
          <span>Changer le code de profil</span>
        </button>
        <button
          type="button"
          class="w-full min-h-[44px] px-gutter-lg rounded-full bg-error-container text-on-error-container border border-error font-label text-label-lg hover:bg-error-container transition-colors"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
          <span>Supprimer le profil</span>
        </button>
      </div>
    </article>

    <!-- Appareils associés -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
      <div class="flex items-center justify-between">
        <h2 class="font-headline text-headline-md text-on-surface">Appareils associés</h2>
        <span class="font-label text-label-sm text-on-surface-variant">2 appareils</span>
      </div>

      <div class="flex flex-col gap-gutter-sm">
        <div
          v-for="device in devices"
          :key="device.id"
          class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
        >
          <div class="flex items-center gap-gutter-md">
            <div class="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[18px] text-on-surface" aria-hidden="true">
                {{ device.type === 'tablet' ? 'tablet_android' : 'phone_android' }}
              </span>
            </div>
            <div class="flex flex-col">
              <span class="font-body text-body-sm text-on-surface">{{ device.name }}</span>
              <span class="font-label text-label-xs text-on-surface-variant">{{ device.model }}</span>
            </div>
          </div>
          <span
            class="px-gutter-sm py-gutter-xs rounded-full text-label-xs font-label"
            :class="device.isOnline ? 'bg-success text-on-success' : 'bg-outline-variant text-on-surface-variant'"
          >
            {{ device.isOnline ? 'En ligne' : 'Hors ligne' }}
          </span>
        </div>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const childPseudonym = computed(() => 'Léo');
const ageBand = computed(() => '6-9 ans');
const profileCode = computed(() => 'ABCD-1234');

const devices = [
  { id: 'dev-1', name: 'Tablette famille', model: 'Tecno Spark 8', type: 'tablet', isOnline: true },
  { id: 'dev-2', name: 'Smartphone enfant', model: 'Infinix Hot 12', type: 'phone', isOnline: false }
];
</script>
