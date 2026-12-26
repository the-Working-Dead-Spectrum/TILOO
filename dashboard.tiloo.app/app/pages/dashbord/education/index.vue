<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-on-surface">Contenus éducatifs</h1>
          <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Gestion des contenus éducatifs et preuve des droits.
          </p>
        </div>

        <button
          @click="showCreateDialog = true"
          :disabled="!hasPermission('content:create')"
          class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-on-surface-variant"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
          Nouveau contenu
        </button>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
    </div>

    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <div v-else>
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-gutter-lg">
        <div class="lg:col-span-3">
          <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
            <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Contenus</h2>

            <div v-if="contents.length === 0" class="py-gutter-xl text-center">
              <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">article_outlined</span>
              <p class="mt-gutter-md font-body text-body-md text-on-surface-variant">Aucun contenu trouvé.</p>
            </div>

            <div v-else class="space-y-gutter-sm">
              <ContentCard
                v-for="content of contents"
                :key="content.id"
                :content="content"
                @publish="handlePublish"
                @withdraw="handleWithdraw"
              />
            </div>
          </article>
        </div>

        <div class="lg:col-span-1">
          <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm sticky top-gutter-lg">
            <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Statuts</h2>
            <ul class="space-y-gutter-sm">
              <li class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-full bg-success text-on-success flex items-center justify-center">
                  <span class="material-symbols-outlined text-[12px]" aria-hidden="true">check_circle</span>
                </span>
                <span class="font-body text-body-md text-on-surface">Publié</span>
              </li>
              <li class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-full bg-warning text-on-warning flex items-center justify-center">
                  <span class="material-symbols-outlined text-[12px]" aria-hidden="true">pending</span>
                </span>
                <span class="font-body text-body-md text-on-surface">Brouillon / Relecture</span>
              </li>
              <li class="flex items-center gap-gutter-sm">
                <span class="w-8 h-8 rounded-full bg-error text-on-error flex items-center justify-center">
                  <span class="material-symbols-outlined text-[12px]" aria-hidden="true">remove_circle</span>
                </span>
                <span class="font-body text-body-md text-on-surface">Retiré</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </div>

    <!-- Create dialog -->
    <div v-if="showCreateDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="showCreateDialog = false"></div>
      <article class="relative z-10 bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-on-surface mb-gutter-lg">Nouveau contenu éducatif</h2>
        <form @submit.prevent="handleCreate" class="space-y-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">Titre</label>
            <input
              v-model="form.title"
              type="text"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">Catégorie</label>
            <input
              v-model="form.category"
              type="text"
              placeholder="Mathématiques, Français, etc."
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">Tranche d'âge</label>
            <input
              v-model="form.ageBand"
              type="text"
              placeholder="3-5 ans"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">Langue</label>
            <input
              v-model="form.language"
              type="text"
              placeholder="fr"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">URL</label>
            <input
              v-model="form.url"
              type="url"
              placeholder="https://..."
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">Preuve des droits (URL)</label>
            <input
              v-model="form.rightsProof"
              type="url"
              placeholder="Lien vers la preuve"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-md">
            <button
              type="button"
              @click="showCreateDialog = false"
              class="px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface-variant hover:bg-surface-container-low transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="createLoading"
              class="px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-on-surface-variant"
            >
              Créer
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
import ContentCard from '~/components/dashboard/ContentCard.vue';

definePageMeta({ middleware: [] });

const authStore = useAuthStore();

const contents = ref<any[]>([]);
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
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    const res = await $fetch('/api/v1/admin/education', {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    contents.value = res;
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

async function handleCreate() {
  createLoading.value = true;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch('/api/v1/admin/education', {
      method: 'POST',
      body: form.value,
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    showCreateDialog.value = false;
    form.value = { title: '', category: '', ageBand: '', language: '', url: '', rightsProof: '' };
    await loadContents();
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors de la création';
  } finally {
    createLoading.value = false;
  }
}

async function handlePublish(contentId: string) {
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch(`/api/v1/admin/education/${contentId}/publish`, {
      method: 'POST',
      body: { rightsProof: '' },
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    await loadContents();
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors de la publication';
  }
}

async function handleWithdraw(contentId: string) {
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch(`/api/v1/admin/education/${contentId}/withdraw`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    await loadContents();
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors du retrait';
  }
}
</script>
