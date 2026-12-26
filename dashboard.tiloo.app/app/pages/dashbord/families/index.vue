<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-on-surface">Familles et appareils</h1>
          <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Gestion des comptes familles, suspension et révocation d'appareils.
          </p>
        </div>

        <div class="flex items-center gap-gutter-sm">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher par email..."
            class="w-full min-w-[200px] min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
          />
          <button
            @click="searchFamilies"
            class="px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">search</span>
          </button>
        </div>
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
        <!-- Family list -->
        <div class="lg:col-span-3">
          <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
            <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Familles</h2>

            <div v-if="families.length === 0" class="py-gutter-xl text-center">
              <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">people_outline</span>
              <p class="mt-gutter-md font-body text-body-md text-on-surface-variant">Aucune famille trouvée.</p>
            </div>

            <div v-else class="space-y-gutter-sm">
              <FamilyCard
                v-for="family of families"
                :key="family.id"
                :family="family"
                @suspend="handleSuspend"
                @reactivate="handleReactivate"
              />
            </div>
          </article>
        </div>

        <!-- Family detail -->
        <div v-if="selectedFamily" class="lg:col-span-1">
          <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm sticky top-gutter-lg">
            <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Détail famille</h2>
            <div class="space-y-gutter-md">
              <div>
                <p class="font-label text-label-sm text-on-surface-variant">E-mail</p>
                <p class="font-body text-body-md text-on-surface">{{ selectedFamily.emailMasked }}</p>
              </div>
              <div>
                <p class="font-label text-label-sm text-on-surface-variant">État</p>
                <span
                  :class="{
                    'text-success': selectedFamily.accountState === 'active',
                    'text-error': selectedFamily.accountState === 'suspended'
                  }"
                  class="font-label text-label-sm"
                >
                  {{ selectedFamily.accountState === 'active' ? 'Actif' : 'Suspendu' }}
                </span>
              </div>
              <div>
                <p class="font-label text-label-sm text-on-surface-variant">Appareils</p>
                <ul>
                  <li v-for="device of selectedFamily.devices" :key="device.id" class="font-body text-body-md text-on-surface-variant">
                    {{ device.name }} ({{ device.version }})
                  </li>
                </ul>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '~/stores/auth';
import FamilyCard from '~/components/dashboard/FamilyCard.vue';

definePageMeta({ middleware: [] });

const authStore = useAuthStore();

const searchQuery = ref('');
const families = ref<any[]>([]);
const selectedFamily = ref<any>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const hasPermission = (permission: string): boolean => {
  const role = authStore.guardianRole;
  const rolePermissions: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: [],
    validateur: [],
    support: ['family:search', 'family:read', 'family:suspend', 'family:reactivate', 'device:revoke', 'family:email:resend'],
    responsable_donnees: ['family:search', 'family:read'],
    exploitation: [],
  };
  const perms = rolePermissions[role] ?? [];
  return perms.includes('*') || perms.includes(permission);
};

onMounted(() => {
  searchFamilies();
});

async function searchFamilies() {
  loading.value = true;
  error.value = null;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    const res = await $fetch('/api/v1/admin/families/search', {
      method: 'GET',
      params: { search: searchQuery.value },
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    families.value = res;
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors de la recherche';
  } finally {
    loading.value = false;
  }
}

async function handleSuspend(familyId: string) {
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch(`/api/v1/admin/families/${familyId}/suspend`, {
      method: 'PATCH',
      body: { motif: 'Suspension administrateur' },
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    await searchFamilies();
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors de la suspension';
  }
}

async function handleReactivate(familyId: string) {
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch(`/api/v1/admin/families/${familyId}/reactivate`, {
      method: 'PATCH',
      body: { motif: 'Réactivation administrateur' },
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    await searchFamilies();
  } catch (err: any) {
    error.value = err?.message || 'Erreur lors de la réactivation';
  }
}
</script>
