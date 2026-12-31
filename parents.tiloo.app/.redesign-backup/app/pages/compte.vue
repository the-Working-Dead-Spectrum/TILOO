<template>
  <default-layout
    page-title="Mon compte"
    page-subtitle="Compte familial"
    page-icon="account_circle"
    page-description="Gérez votre compte parent, le code PIN de sortie, la confidentialité et les notifications."
  >
    <!-- Contenu principal -->
    <section class="grid grid-cols-1 xl:grid-cols-2 gap-gutter-xl items-start">
      <!-- Carte 1 : Compte familial -->
      <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div class="flex items-center gap-gutter-md">
          <div class="w-12 h-12 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">account_circle</span>
          </div>
          <div class="flex flex-col">
            <h2 class="font-headline text-headline-md text-on-surface">Compte familial</h2>
            <span class="font-body text-body-md text-on-surface-variant">
              Famille Kouassi · Côte d&#39;Ivoire
            </span>
          </div>
        </div>

        <div class="p-gutter-md rounded-lg bg-surface-container-low flex flex-col gap-gutter-sm">
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Adresse e-mail principale</span>
            <span class="font-label text-label-lg text-on-surface">{{ guardianEmail }}</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Langue de l&#39;interface</span>
            <span class="font-label text-label-lg text-on-surface">Français</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Rôle</span>
            <span class="font-label text-label-lg text-on-surface">{{ guardianRole }}</span>
          </div>
          <div class="flex items-center justify-between gap-gutter-sm">
            <span class="font-label text-label-sm text-on-surface-variant">Co-parents associés</span>
            <span class="font-label text-label-lg text-on-surface">1 parent actif</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            class="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span>
            <span>Inviter un co-parent</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-lg"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">key</span>
            <span>Changer le mot de passe</span>
          </button>
        </div>
      </article>

      <!-- Carte 2 : Sécurité & Code PIN parent -->
      <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div class="flex items-start justify-between gap-gutter-md">
          <div class="flex items-center gap-gutter-md">
            <div class="w-12 h-12 rounded-full bg-secondary-container/40 text-secondary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[24px]" aria-hidden="true">pin</span>
            </div>
            <div class="flex flex-col">
              <h2 class="font-headline text-headline-md text-on-surface">Code PIN &amp; kiosque</h2>
              <span class="font-body text-body-md text-on-surface-variant">
                Protège la sortie du mode enfant sur Android
              </span>
            </div>
          </div>
          <span class="px-gutter-md py-gutter-xs rounded-full bg-success text-on-success font-label text-label-sm shrink-0">
            Actif
          </span>
        </div>

        <div class="p-gutter-md rounded-lg bg-surface-container-low flex items-center justify-between gap-gutter-md">
          <div class="flex flex-col">
            <span class="font-label text-label-lg text-on-surface">Code PIN parent (4 chiffres)</span>
            <span class="font-mono text-mono-md text-primary tracking-widest">••••</span>
          </div>
          <button
            type="button"
            class="min-h-[40px] px-gutter-md rounded-full bg-surface-container-lowest text-primary border border-outline-variant font-label text-label-sm shrink-0"
          >
            Modifier le PIN
          </button>
        </div>

        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs border-b border-outline-variant/40">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Exiger le PIN pour les réglages locaux</span>
              <span class="font-body text-body-md text-on-surface-variant">Bloque la désinstallation sans accord parent</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-label="Exiger le PIN"
              class="toggle-switch w-12 h-7 rounded-full bg-primary p-gutter-xs flex items-center justify-end transition-colors shrink-0"
            >
              <span class="w-5 h-5 rounded-full bg-on-primary"></span>
            </button>
          </div>

          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Appels d&#39;urgence toujours accessibles</span>
              <span class="font-body text-body-md text-on-surface-variant">Disponible même en mode veille ou verrouillé</span>
            </div>
            <span class="px-gutter-md py-gutter-xs rounded-full bg-success text-on-success font-label text-label-sm shrink-0">
              Obligatoire
            </span>
          </div>
        </div>
      </article>

      <!-- Carte 3 : Confidentialité & Données -->
      <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div class="flex items-center gap-gutter-md">
          <div class="w-12 h-12 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">shield_lock</span>
          </div>
          <div class="flex flex-col">
            <h2 class="font-headline text-headline-md text-on-surface">Confidentialité</h2>
            <span class="font-body text-body-md text-on-surface-variant">Collecte limitée au strict nécessaire</span>
          </div>
        </div>

        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs border-b border-outline-variant/40">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Localisation facultative des appareils</span>
              <span class="font-body text-body-md text-on-surface-variant">Désactivée par défaut pour préserver la vie privée</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="false"
              aria-label="Localisation facultative"
              class="toggle-switch w-12 h-7 rounded-full bg-outline-variant p-gutter-xs flex items-center justify-start transition-colors shrink-0"
            >
              <span class="w-5 h-5 rounded-full bg-surface-container-lowest"></span>
            </button>
          </div>

          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Synchronisation hors ligne</span>
              <span class="font-body text-body-md text-on-surface-variant">Applique les règles même sans connexion Internet</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-label="Synchronisation hors ligne"
              class="toggle-switch w-12 h-7 rounded-full bg-primary p-gutter-xs flex items-center justify-end transition-colors shrink-0"
            >
              <span class="w-5 h-5 rounded-full bg-on-primary"></span>
            </button>
          </div>
        </div>

        <div class="p-gutter-md rounded-lg bg-surface-container-low flex items-center gap-gutter-md">
          <span class="material-symbols-outlined text-[20px] text-success shrink-0" aria-hidden="true">verified_user</span>
          <span class="font-body text-body-md text-on-surface-variant">
            TILOO ne lit ni vos SMS, ni WhatsApp, ni les appels, et n&#39;active jamais le micro.
          </span>
        </div>
      </article>

      <!-- Carte 4 : Notifications & compte -->
      <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div class="flex items-center gap-gutter-md">
          <div class="w-12 h-12 rounded-full bg-tertiary-container/20 text-tertiary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">notifications</span>
          </div>
          <div class="flex flex-col">
            <h2 class="font-headline text-headline-md text-on-surface">Notifications &amp; compte</h2>
            <span class="font-body text-body-md text-on-surface-variant">Alertes parentales et gestion des données</span>
          </div>
        </div>

        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs border-b border-outline-variant/40">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Demandes des enfants</span>
              <span class="font-body text-body-md text-on-surface-variant">Alerte lors d&#39;une demande de temps ou d&#39;accès</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-label="Notifications demandes"
              class="toggle-switch w-12 h-7 rounded-full bg-primary p-gutter-xs flex items-center justify-end transition-colors shrink-0"
            >
              <span class="w-5 h-5 rounded-full bg-on-primary"></span>
            </button>
          </div>

          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs border-b border-outline-variant/40">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Tentatives d&#39;accès bloquées</span>
              <span class="font-body text-body-md text-on-surface-variant">Signalement des apps ou sites refusés</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-label="Notifications blocages"
              class="toggle-switch w-12 h-7 rounded-full bg-primary p-gutter-xs flex items-center justify-end transition-colors shrink-0"
            >
              <span class="w-5 h-5 rounded-full bg-on-primary"></span>
            </button>
          </div>

          <div class="flex items-center justify-between gap-gutter-md py-gutter-xs">
            <div class="flex flex-col">
              <span class="font-label text-label-lg text-on-surface">Résumé hebdomadaire par e-mail</span>
              <span class="font-body text-body-md text-on-surface-variant">Envoyé chaque dimanche soir</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="false"
              aria-label="Résumé hebdomadaire"
              class="toggle-switch w-12 h-7 rounded-full bg-outline-variant p-gutter-xs flex items-center justify-start transition-colors shrink-0"
            >
              <span class="w-5 h-5 rounded-full bg-surface-container-lowest"></span>
            </button>
          </div>
        </div>

        <div class="pt-gutter-md border-t border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-sm">
          <button
            type="button"
            @click="handleLogout"
            class="min-h-[40px] px-gutter-md rounded-full bg-surface-container-low text-on-surface font-label text-label-sm"
          >
            Se déconnecter
          </button>
          <button
            type="button"
            class="min-h-[40px] px-gutter-md rounded-full bg-error-container text-on-error-container font-label text-label-sm"
          >
            Supprimer le compte familial
          </button>
        </div>
      </article>
    </section>
  </default-layout>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
import { computed } from 'vue';

const authStore = useAuthStore();

const guardianEmail = computed(() => authStore.guardianEmail);
const guardianRole = computed(() => authStore.guardianRole);

async function handleLogout() {
  await authStore.logout();
  await navigateTo('/connexion');
}
</script>
