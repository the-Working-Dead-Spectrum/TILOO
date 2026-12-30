<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Annonces de service</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Publication d'annonces de service à destination des parents, sans publicité.
          </p>
        </div>

        <button
          @click="showCreateDialog = true"
          :disabled="!hasPermission('operations:announcements:create')"
          class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
          Nouvelle annonce
        </button>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <LoadingSkeleton variant="rows" :count="3" />
    </div>

    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <div v-else>
      <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
        <h2 class="font-title text-title-md text-ink mb-gutter-md">Annonces actives</h2>

        <div v-if="announcements.length === 0" class="py-gutter-xl text-center">
          <span class="material-symbols-outlined text-[48px] text-muted-text" aria-hidden="true">announcement</span>
          <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucune annonce publiée.</p>
        </div>

        <div v-else class="space-y-gutter-md">
          <div
            v-for="announcement of announcements"
            :key="announcement.id"
            class="rounded-lg border border-border bg-surface-container-low p-gutter-md shadow-sm"
          >
            <div class="flex items-start justify-between mb-gutter-sm">
              <div>
                <p class="font-label text-label-sm text-ink">{{ announcement.title }}</p>
                <p class="font-body text-body-md text-muted-text">{{ announcement.message }}</p>
              </div>
              <div class="flex flex-col items-end gap-gutter-xs">
                <span
                  v-if="announcement.expiresAt && new Date(announcement.expiresAt) < new Date()"
                  class="px-gutter-xs py-gutter-xs rounded-md text-xs font-label bg-error text-on-error"
                >
                  Expirée
                </span>
                <span v-else class="px-gutter-xs py-gutter-xs rounded-md text-xs font-label bg-success text-on-success">
                  Active
                </span>
                <span class="font-label text-xs text-muted-text">
                  {{ new Date(announcement.publishedAt).toLocaleDateString('fr-FR') }}
                </span>
              </div>
            </div>
            <button
              v-if="hasPermission('operations:announcements:create')"
              @click="deleteAnnouncement(announcement.id)"
              class="mt-gutter-sm px-gutter-sm py-gutter-xs rounded-md border border-error text-error font-label text-label-xs hover:bg-error-container transition-colors"
            >
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
              Supprimer
            </button>
          </div>
        </div>
      </article>
    </div>

    <!-- Create dialog -->
    <div v-if="showCreateDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="showCreateDialog = false"></div>
      <article class="relative z-10 bg-surface border border-border/60 rounded-lg p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-ink mb-gutter-lg">Nouvelle annonce de service</h2>
        <form @submit.prevent="handleCreate" class="space-y-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Titre</label>
            <input
              v-model="form.title"
              type="text"
              placeholder="Ex: Maintenance prévue le samedi"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Message</label>
            <textarea
              v-model="form.message"
              rows="4"
              placeholder="Contenu de l'annonce..."
              class="w-full min-h-[88px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            ></textarea>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Date d'expiration (optionnelle)</label>
            <input
              v-model="form.expiresAt"
              type="datetime-local"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
            />
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-md">
            <button
              type="button"
              @click="showCreateDialog = false"
              class="px-gutter-md py-gutter-sm rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="createLoading"
              class="px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
            >
              Publier
            </button>
          </div>
        </form>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '~/stores/auth';
import { dashboardApi } from '~/utils/api';
import type { ServiceAnnouncementDto } from '~/types/api';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

const authStore = useAuthStore();

const announcements = ref<ServiceAnnouncementDto[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const showCreateDialog = ref(false);
const createLoading = ref(false);
const form = ref({
  title: '',
  message: '',
  expiresAt: '',
});

const hasPermission = (permission: string): boolean => {
  const role = authStore.guardianRole;
  const rolePermissions: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: [],
    validateur: [],
    support: [],
    responsable_donnees: [],
    exploitation: ['operations:announcements:create'],
  };
  const perms = rolePermissions[role] ?? [];
  return perms.includes('*') || perms.includes(permission);
};

onMounted(async () => {
  loading.value = true;
  try {
    announcements.value = await dashboardApi.getServiceAnnouncements();
  } catch (e) {
    error.value = e?.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
});

async function handleCreate() {
  createLoading.value = true;
  try {
    await dashboardApi.createServiceAnnouncement(form.value);
    showCreateDialog.value = false;
    form.value = { title: '', message: '', expiresAt: '' };
    announcements.value = await dashboardApi.getServiceAnnouncements();
  } catch (e) {
    error.value = e?.message || 'Erreur lors de la création';
  } finally {
    createLoading.value = false;
  }
}

async function deleteAnnouncement(id: string) {
  if (!window.confirm('Supprimer cette annonce ?')) return;
  try {
    await dashboardApi.deleteServiceAnnouncement(id);
    announcements.value = announcements.value.filter((a) => a.id !== id);
  } catch (e) {
    error.value = e?.message || 'Erreur lors de la suppression';
  }
}
</script>