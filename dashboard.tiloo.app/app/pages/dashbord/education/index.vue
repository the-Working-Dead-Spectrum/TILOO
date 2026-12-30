<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Contenus éducatifs</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Gestion des contenus éducatifs et preuve des droits.
          </p>
        </div>

        <button
          @click="showCreateDialog = true"
          :disabled="!hasPermission('content:create')"
          class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
          Nouveau contenu
        </button>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <LoadingSkeleton variant="cards" :count="3" />
    </div>

    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <div v-else>
      <div class="grid grid-cols-1 xl:grid-cols-4 gap-gutter-lg">
        <div class="xl:col-span-3">
          <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm">
            <h2 class="font-title text-title-md text-ink mb-gutter-md">Contenus</h2>

            <div v-if="contents.length === 0" class="py-gutter-xl text-center">
              <span class="material-symbols-outlined text-[48px] text-muted-text" aria-hidden="true">article_outlined</span>
              <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucun contenu trouvé.</p>
            </div>

            <div v-else class="space-y-gutter-sm">
              <ContentCard
                v-for="content of contents"
                :key="content.id"
                :content="content"
                @publish="handlePublish"
                @withdraw="handleWithdraw"
                @preview="handlePreview"
                @withdraw-urgent="handleWithdrawUrgent"
              />
            </div>
          </article>
        </div>

        <div class="xl:col-span-1">
          <article class="rounded-lg border border-border bg-surface p-gutter-lg shadow-sm sticky top-gutter-lg">
            <h2 class="font-title text-title-md text-ink mb-gutter-md">Statuts</h2>
            <ul class="space-y-gutter-sm">
              <li class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-md bg-success text-on-success flex items-center justify-center">
                  <span class="material-symbols-outlined text-[12px]" aria-hidden="true">check_circle</span>
                </span>
                <span class="font-body text-body-md text-ink">Publié</span>
              </li>
              <li class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-md bg-warning text-on-warning flex items-center justify-center">
                  <span class="material-symbols-outlined text-[12px]" aria-hidden="true">pending</span>
                </span>
                <span class="font-body text-body-md text-ink">Brouillon / Relecture</span>
              </li>
              <li class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-md bg-error text-on-error flex items-center justify-center">
                  <span class="material-symbols-outlined text-[12px]" aria-hidden="true">remove_circle</span>
                </span>
                <span class="font-body text-body-md text-ink">Retiré</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </div>

    <!-- Create dialog -->
    <div v-if="showCreateDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="showCreateDialog = false"></div>
      <article class="relative z-10 bg-surface border border-border/60 rounded-lg p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-ink mb-gutter-lg">Nouveau contenu éducatif</h2>
        <form @submit.prevent="handleCreate" class="space-y-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Titre</label>
            <input
              v-model="form.title"
              type="text"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Catégorie</label>
            <input
              v-model="form.category"
              type="text"
              placeholder="Mathématiques, Français, etc."
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Tranche d'âge</label>
            <input
              v-model="form.ageBand"
              type="text"
              placeholder="3-5 ans"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Langue</label>
            <input
              v-model="form.language"
              type="text"
              placeholder="fr"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">URL</label>
            <input
              v-model="form.url"
              type="url"
              placeholder="https://..."
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Preuve des droits (URL)</label>
            <input
              v-model="form.rightsProof"
              type="url"
              placeholder="Lien vers la preuve"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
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
              Créer
            </button>
          </div>
        </form>
      </article>
    </div>

    <!-- Preview dialog -->
    <div v-if="previewDialogOpen && previewContent" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="previewDialogOpen = false"></div>
      <article class="relative z-10 bg-surface border border-border/60 rounded-lg p-gutter-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between mb-gutter-lg">
          <h2 class="font-headline text-headline-md text-ink">Aperçu — {{ previewContent.title }}</h2>
          <button
            @click="previewDialogOpen = false"
            class="text-muted-text hover:text-ink transition-colors"
            aria-label="Fermer l'aperçu"
          >
            <span class="material-symbols-outlined text-[24px]" aria-hidden="true">close</span>
          </button>
        </div>
        <div class="flex-1 overflow-y-auto bg-surface-container-low rounded-md p-gutter-lg border border-border/60">
          <iframe
            :src="previewUrl"
            class="w-full h-[500px] rounded-md border-0"
            title="Aperçu du contenu"
          ></iframe>
          <div class="mt-gutter-lg pt-gutter-md border-t border-border/40">
            <p class="font-label text-label-sm text-muted-text">Tranche d'âge : {{ previewContent.ageBand }}</p>
            <p class="font-label text-label-sm text-muted-text">Catégorie : {{ previewContent.category }}</p>
            <p class="font-label text-label-sm text-muted-text">Langue : {{ previewContent.language }}</p>
            <p class="font-label text-label-sm text-muted-text">Statut : {{ previewContent.status }}</p>
            <p class="font-label text-label-sm text-muted-text mt-gutter-sm">
              Preuve des droits : {{ previewContent.rightsProof ? 'Enregistrée' : 'Manquante' }}
            </p>
          </div>
        </div>
        <div class="mt-gutter-lg">
          <button
            @click="previewDialogOpen = false"
            class="px-gutter-md py-gutter-sm rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
          >
            Fermer l'aperçu
          </button>
        </div>
      </article>
    </div>

    <!-- Urgent withdrawal dialog -->
    <div v-if="urgentWithdrawDialogOpen && urgentWithdrawContentId" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="urgentWithdrawDialogOpen = false"></div>
      <article class="relative z-10 bg-surface border border-border/60 rounded-lg p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-ink mb-gutter-lg">Retrait urgent</h2>
        <p class="font-body text-body-md text-muted-text mb-gutter-lg">
          Cette action retire immédiatement le contenu de l'application enfant, y compris des contenus déjà téléchargés. La décision sera transmise aux appareils lors de leur prochaine synchronisation.
        </p>
        <div class="flex flex-col gap-gutter-xs">
          <label class="font-label text-label-sm text-ink">Motif du retrait urgent</label>
          <textarea
            v-model="urgentWithdrawMotif"
            rows="3"
            class="w-full min-h-[88px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
            required
          ></textarea>
        </div>
        <p v-if="urgentWithdrawMotif.length > 0 && urgentWithdrawMotif.length < 10" class="font-body text-body-sm text-error">
          Le motif doit contenir au moins 10 caractères.
        </p>
        <div class="flex justify-end gap-gutter-sm pt-gutter-md">
          <button
            type="button"
            @click="urgentWithdrawDialogOpen = false"
            class="px-gutter-md py-gutter-sm rounded-md border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
          >
            Annuler
          </button>
          <button
            type="button"
            @click="confirmUrgentWithdraw"
            :disabled="urgentWithdrawLoading || urgentWithdrawMotif.length < 10"
            class="px-gutter-md py-gutter-sm rounded-md border border-warning text-warning font-label text-label-sm hover:bg-warning-container transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
          >
            {{ urgentWithdrawLoading ? 'Retrait en cours...' : 'Confirmer le retrait urgent' }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '~/stores/auth';
import ContentCard from '~/components/dashboard/ContentCard.vue';
import { dashboardApi } from '~/utils/api';
import type { EducationContentDto } from '~/types/api';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';

definePageMeta({ middleware: [] });

const authStore = useAuthStore();

const contents = ref<EducationContentDto[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const showCreateDialog = ref(false);
const createLoading = ref(false);
const form = ref({
  title: '',
  category: '',
  ageBand: '',
  language: '',
  url: '',
  rightsProof: '',
});

// Preview dialog
const previewDialogOpen = ref(false);
const previewContent = ref<EducationContentDto | null>(null);
const previewUrl = ref<string | null>(null);

// Urgent withdrawal dialog
const urgentWithdrawDialogOpen = ref(false);
const urgentWithdrawContentId = ref<string | null>(null);
const urgentWithdrawMotif = ref('');
const urgentWithdrawLoading = ref(false);

const hasPermission = (permission: string): boolean => {
  const role = authStore.guardianRole;
  const rolePermissions: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: ['content:read', 'content:create', 'content:update'],
    validateur: ['content:read', 'content:publish', 'content:withdraw', 'content:preview'],
    support: [],
    responsable_donnees: [],
    exploitation: [],
  };
  const perms = rolePermissions[role] ?? [];
  return perms.includes('*') || perms.includes(permission);
};

onMounted(() => {
  loadContents();
});

async function loadContents() {
  loading.value = true;
  error.value = null;
  try {
    contents.value = await dashboardApi.getEducationContents();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

async function handleCreate() {
  createLoading.value = true;
  try {
    await dashboardApi.createEducationContent(form.value);
    showCreateDialog.value = false;
    form.value = { title: '', category: '', ageBand: '', language: '', url: '', rightsProof: '' };
    await loadContents();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors de la création';
  } finally {
    createLoading.value = false;
  }
}

async function handlePublish(contentId: string) {
  try {
    await dashboardApi.publishEducationContent(contentId);
    await loadContents();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors de la publication';
  }
}

async function handleWithdraw(contentId: string) {
  try {
    await dashboardApi.withdrawEducationContent(contentId);
    await loadContents();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du retrait';
  }
}

async function handlePreview(contentId: string) {
  const content = contents.value.find((c) => c.id === contentId);
  if (!content) return;
  previewContent.value = content;
  previewDialogOpen.value = true;
  try {
    const result = await dashboardApi.previewEducationContent(contentId);
    previewUrl.value = result.previewUrl;
  } catch (err: any) {
    error.value = err.message || 'Erreur lors de la génération de l\'aperçu';
  }
}

async function handleWithdrawUrgent(contentId: string) {
  urgentWithdrawContentId.value = contentId;
  urgentWithdrawMotif.value = '';
  urgentWithdrawDialogOpen.value = true;
}

async function confirmUrgentWithdraw() {
  if (!urgentWithdrawContentId.value || urgentWithdrawMotif.value.length < 10) return;
  urgentWithdrawLoading.value = true;
  try {
    await dashboardApi.withdrawEducationContentUrgent(urgentWithdrawContentId.value, urgentWithdrawMotif.value);
    urgentWithdrawDialogOpen.value = false;
    urgentWithdrawContentId.value = null;
    urgentWithdrawMotif.value = '';
    await loadContents();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du retrait urgent';
  } finally {
    urgentWithdrawLoading.value = false;
  }
}
</script>