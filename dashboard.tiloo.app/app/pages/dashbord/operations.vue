<template>
  <div class="space-y-section">
    <!-- Page intro -->
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Supervision</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            État de l’infrastructure : santé des serveurs, synchronisations, notifications, sauvegardes et compatibilité des appareils.
          </p>
        </div>
      </div>
    </header>

    <!-- Santé des serveurs -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">Santé des serveurs</h2>
        <button
          @click="fetchHealth"
          :disabled="dashboardStore.healthLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.healthLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.healthError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.healthError }}</span>
      </div>

      <div v-else-if="dashboardStore.health.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <HealthItem
          v-for="h of dashboardStore.health"
          :key="h.service"
          :health="h"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucune donnée de santé disponible.</p>
      </div>
    </section>

    <!-- Synchronisation -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">État des synchronisations</h2>
        <button
          @click="fetchSync"
          :disabled="dashboardStore.syncLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.syncLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.syncError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.syncError }}</span>
      </div>

      <div v-else-if="dashboardStore.sync.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <SyncItem
          v-for="s of dashboardStore.sync"
          :key="s.deviceId"
          :sync="s"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucune donnée de synchronisation disponible.</p>
      </div>
    </section>

    <!-- Notifications -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">État des notifications</h2>
        <button
          @click="fetchNotifications"
          :disabled="dashboardStore.notificationsLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.notificationsLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.notificationsError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.notificationsError }}</span>
      </div>

      <div v-else-if="dashboardStore.notifications.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <NotificationItem
          v-for="n of dashboardStore.notifications"
          :key="n.provider"
          :notification="n"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucune donnée de notification disponible.</p>
      </div>
    </section>

    <!-- Sauvegardes -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">État des sauvegardes</h2>
        <button
          @click="fetchBackups"
          :disabled="dashboardStore.backupsLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.backupsLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.backupsError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.backupsError }}</span>
      </div>

      <div v-else-if="dashboardStore.backups.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <BackupItem
          v-for="b of dashboardStore.backups"
          :key="b.id"
          :backup="b"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucune donnée de sauvegarde disponible.</p>
      </div>
    </section>

    <!-- Tests de restauration -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">Tests de restauration</h2>
        <button
          @click="fetchRestoreTests"
          :disabled="dashboardStore.restoreTestsLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.restoreTestsLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.restoreTestsError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.restoreTestsError }}</span>
      </div>

      <div v-else-if="dashboardStore.restoreTests.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <RestoreTestItem
          v-for="t of dashboardStore.restoreTests"
          :key="t.id"
          :test="t"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucun test de restauration disponible.</p>
      </div>
    </section>

    <!-- Versions d'appareils -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">Versions installées</h2>
        <button
          @click="fetchDeviceVersions"
          :disabled="dashboardStore.deviceVersionsLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.deviceVersionsLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.deviceVersionsError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.deviceVersionsError }}</span>
      </div>

      <div v-else-if="dashboardStore.deviceVersions.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <DeviceVersionItem
          v-for="v of dashboardStore.deviceVersions"
          :key="v.version"
          :version="v"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucune donnée de version disponible.</p>
      </div>
    </section>

    <!-- Appareils compatibles -->
    <section class="mb-gutter-lg">
      <div class="flex items-center justify-between mb-gutter-md">
        <h2 class="font-title text-title-md text-ink">Appareils officiellement compatibles</h2>
        <button
          @click="fetchCompatibleDevices"
          :disabled="dashboardStore.compatibleDevicesLoading"
          class="px-gutter-sm py-gutter-xs rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div v-if="dashboardStore.compatibleDevicesLoading" class="flex items-center justify-center py-gutter-md">
        <LoadingSkeleton variant="rows" :count="3" />
      </div>

      <div v-else-if="dashboardStore.compatibleDevicesError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
        <span class="font-body text-body-md">{{ dashboardStore.compatibleDevicesError }}</span>
      </div>

      <div v-else-if="dashboardStore.compatibleDevices.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        <CompatibleDeviceItem
          v-for="d of dashboardStore.compatibleDevices"
          :key="d.model + d.osVersion"
          :device="d"
        />
      </div>

      <div v-else class="rounded-lg p-gutter-xl bg-surface-container-low text-center">
        <p class="font-body text-body-md text-muted-text">Aucun appareil compatible répertorié.</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useDashboardStore } from '~/stores/dashboard';
import HealthItem from '~/components/operations/HealthItem.vue';
import SyncItem from '~/components/operations/SyncItem.vue';
import NotificationItem from '~/components/operations/NotificationItem.vue';
import BackupItem from '~/components/operations/BackupItem.vue';
import RestoreTestItem from '~/components/operations/RestoreTestItem.vue';
import DeviceVersionItem from '~/components/operations/DeviceVersionItem.vue';
import CompatibleDeviceItem from '~/components/operations/CompatibleDeviceItem.vue';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

const dashboardStore = useDashboardStore();

onMounted(() => {
  void Promise.allSettled([
    dashboardStore.fetchHealthStatus(),
    dashboardStore.fetchSyncStatus(),
    dashboardStore.fetchNotificationStatus(),
    dashboardStore.fetchBackups(),
    dashboardStore.fetchRestoreTests(),
    dashboardStore.fetchDeviceVersions(),
    dashboardStore.fetchCompatibleDevices(),
  ]);
});

async function fetchHealth() {
  await dashboardStore.fetchHealthStatus();
}

async function fetchSync() {
  await dashboardStore.fetchSyncStatus();
}

async function fetchNotifications() {
  await dashboardStore.fetchNotificationStatus();
}

async function fetchBackups() {
  await dashboardStore.fetchBackups();
}

async function fetchRestoreTests() {
  await dashboardStore.fetchRestoreTests();
}

async function fetchDeviceVersions() {
  await dashboardStore.fetchDeviceVersions();
}

async function fetchCompatibleDevices() {
  await dashboardStore.fetchCompatibleDevices();
}
</script>