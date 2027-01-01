<template>
  <default-layout
    page-title="Notifications"
    page-subtitle="Alertes et messages"
    page-icon="notifications"
    page-description="Consultez les notifications des enfants et gérez vos préférences."
  >
    <!-- Barre d'actions -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md mb-gutter-lg">
      <div>
        <h3 class="font-headline text-headline-md text-on-surface">Toutes les notifications</h3>
      </div>
      <div class="flex items-center gap-gutter-sm">
        <button
          type="button"
          :class="[
            'px-gutter-md py-gutter-sm rounded-full text-label-sm font-label transition-colors',
            markAllRead ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container-low'
          ]"
        >
          Tout marquer comme lu
        </button>
      </div>
    </div>

    <!-- Liste des notifications -->
    <div v-if="notifications.length > 0" class="space-y-gutter-sm">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="flex items-start justify-between gap-gutter-md p-gutter-md rounded-lg"
        :class="[
          'border border-outline-variant/40',
          notification.isRead ? 'bg-surface-container-low' : 'bg-primary-container/10 border-primary/30'
        ]"
      >
        <div class="flex-1">
          <div class="flex items-start gap-gutter-sm">
            <span class="material-symbols-outlined text-[20px] mt-0.5" aria-hidden="true">
              {{ notification.typeIcon }}
            </span>
            <div class="flex flex-col gap-gutter-xs">
              <span class="font-body text-body-sm text-on-surface">{{ notification.title }}</span>
              <span class="font-body text-body-sm text-on-surface-variant">{{ notification.body }}</span>
            </div>
          </div>
          <span class="font-mono text-mono-xs text-on-surface-variant">{{ notification.date }}</span>
        </div>

        <div v-if="!notification.isRead" class="w-2 h-2 rounded-full bg-primary shrink-0"></div>
      </div>
    </div>

    <!-- État vide -->
    <div v-else class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
      <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">notifications_none</span>
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucune notification</h3>
      <p class="font-body text-body-md text-on-surface-variant">
        Vous êtes à jour. Aucune notification en attente.
      </p>
    </div>
  </default-layout>
</template>

<script setup lang="ts">
const markAllRead = false;

const notifications = [
  {
    id: 'notif-1',
    title: 'Demande de temps supplémentaire',
    body: 'Léo demande 30 minutes supplémentaires pour aujourd&#39;hui.',
    typeIcon: 'schedule',
    date: 'Il y a 15 min',
    isRead: false
  },
  {
    id: 'notif-2',
    title: 'Appareil hors ligne',
    body: 'Le smartphone de Chloé n&#39;est pas synchronisé depuis plus de 48 heures.',
    typeIcon: 'devices',
    date: 'Hier',
    isRead: false
  },
  {
    id: 'notif-3',
    title: 'Demande acceptée',
    body: 'La demande de temps de Léo a été appliquée sur l&#39;appareil.',
    typeIcon: 'check_circle',
    date: 'Il y a 2 jours',
    isRead: true
  }
];
</script>
