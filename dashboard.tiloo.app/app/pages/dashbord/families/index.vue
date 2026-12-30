<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Familles et appareils</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Rechercher un compte famille et effectuer les actions de support autorisées.
          </p>
        </div>

        <div class="flex items-center gap-gutter-sm w-full md:w-auto">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher par e-mail..."
            class="w-full min-w-[200px] min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
          />
          <button
            @click="searchFamilies"
            class="px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">search</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Loading state -->
    <LoadingSkeleton v-if="loading" variant="rows" :count="5" />

    <!-- Error state -->
    <div v-else-if="error" class="rounded-lg p-gutter-md bg-error-container text-on-error-container flex items-center gap-gutter-sm">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">error</span>
      <span class="font-body text-body-md">{{ error }}</span>
    </div>

    <!-- Results -->
    <div v-else>
      <article class="rounded-lg border border-border bg-surface shadow-sm overflow-hidden">
        <div class="p-gutter-lg border-b border-border/60">
          <h2 class="font-title text-title-md text-ink mb-gutter-md">Résultats</h2>
        </div>

        <div v-if="families.length === 0" class="p-gutter-xl text-center">
          <span class="material-symbols-outlined text-[48px] text-outline-variant mb-gutter-md" aria-hidden="true">people_outline</span>
          <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucune famille trouvée.</p>
        </div>

        <div v-else class="divide-y divide-border/60">
          <FamilyCard
            v-for="family of families"
            :key="family.id"
            :family="family"
            :selected="selectedFamilyId === family.id"
            @click="selectFamily(family.id)"
            @suspend="handleSuspend"
            @reactivate="handleReactivate"
            @revoke-device="openDeviceRevokeDialog"
          />
        </div>
      </article>
    </div>

    <!-- Side panel (detail) -->
    <div
      v-if="selectedFamily && familyAccessGranted"
      class="fixed inset-y-0 right-0 z-50 w-full max-w-md h-full bg-surface border-l border-border/60 flex flex-col shadow-2xl transform transition-transform duration-300"
    >
      <div class="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-border/60 bg-surface-container-low">
        <div>
          <h2 class="font-title text-title-md text-ink">Détail famille</h2>
          <p class="font-label text-xs text-muted-text">
            Accès journalisé · {{ new Date(accessInfo?.grantedAt ?? Date.now()).toLocaleDateString('fr-FR') }}
          </p>
        </div>
        <button
          @click="closePanel"
          class="text-muted-text hover:text-ink transition-colors"
          aria-label="Fermer le panneau"
        >
          <span class="material-symbols-outlined text-[24px]" aria-hidden="true">close</span>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-gutter-lg">
        <div class="space-y-gutter-lg">
          <div>
            <p class="font-label text-label-sm text-muted-text">E-mail</p>
            <p class="font-body text-body-md text-ink">{{ selectedFamily.emailMasked }}</p>
          </div>
          <div class="flex items-center gap-gutter-xs">
            <p class="font-label text-label-sm text-muted-text">État du compte</p>
            <span
              :class="{
                'bg-success-container text-on-success': selectedFamily.accountState === 'active',
                'bg-error-container text-on-error': selectedFamily.accountState === 'suspended'
              }"
              class="px-gutter-md py-gutter-xs rounded-full text-xs font-label"
            >
              {{ selectedFamily.accountState === 'active' ? 'Actif' : 'Suspendu' }}
            </span>
          </div>
          <div>
            <p class="font-label text-label-sm text-muted-text">Appareils</p>
            <ul class="space-y-gutter-sm">
              <li
                v-for="device of selectedFamily.devices"
                :key="device.id"
                class="flex items-center justify-between p-gutter-sm rounded-md bg-surface-container-low border border-border/60"
              >
                <span class="font-body text-body-md text-ink">{{ device.name }} ({{ device.version }})</span>
                <button
                  v-if="hasPermission('device:revoke')"
                  @click="openDeviceRevokeDialog(device.id)"
                  class="text-error hover:text-error-container transition-colors px-gutter-sm py-gutter-xs rounded"
                  :aria-label="`Révoquer l'appareil ${device.name}`"
                >
                  <span class="material-symbols-outlined text-[14px]" aria-hidden="true">devices_other</span>
                </button>
              </li>
            </ul>
          </div>
          <div v-if="accessInfo" class="pt-gutter-md border-t border-border/60">
            <p class="font-label text-label-xs text-muted-text">Motif d'accès</p>
            <p class="font-body text-body-md text-ink">{{ accessInfo.motif }}</p>
          </div>
        </div>
      </div>

      <div class="p-gutter-lg border-t border-border/60 bg-surface-container-low">
        <div class="flex items-center gap-gutter-sm">
          <button
            v-if="selectedFamily.accountState === 'active' && hasPermission('family:suspend')"
            @click="handleSuspend(selectedFamily.id)"
            class="flex-1 min-h-[44px] px-gutter-md py-gutter-sm rounded-md border border-error text-error font-label text-label-sm hover:bg-error-container transition-colors"
          >
            Suspendre le compte
          </button>
          <button
            v-else-if="selectedFamily.accountState === 'suspended' && hasPermission('family:reactivate')"
            @click="handleReactivate(selectedFamily.id)"
            class="flex-1 min-h-[44px] px-gutter-md py-gutter-sm rounded-md border border-success text-success font-label text-label-sm hover:bg-success-container transition-colors"
          >
            Réactiver le compte
          </button>
        </div>
      </div>
    </div>

    <!-- Locked panel (access required) -->
    <div
      v-if="selectedFamily && !familyAccessGranted"
      class="fixed inset-y-0 right-0 z-50 w-full max-w-md h-full bg-surface border-l border-border/60 flex flex-col shadow-2xl transform transition-transform duration-300"
    >
      <div class="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-border/60 bg-surface-container-low">
        <div>
          <h2 class="font-title text-title-md text-ink">Accès au dossier</h2>
          <p class="font-label text-xs text-muted-text">Justification requise avant ouverture</p>
        </div>
        <button
          @click="closePanel"
          class="text-muted-text hover:text-ink transition-colors"
          aria-label="Fermer"
        >
          <span class="material-symbols-outlined text-[24px]" aria-hidden="true">close</span>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-gutter-lg">
        <div class="flex items-center gap-gutter-sm mb-gutter-lg">
          <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">lock</span>
          <div>
            <h3 class="font-title text-title-md text-ink mb-gutter-xs">Saisissez un motif</h3>
            <p class="font-body text-body-sm text-muted-text">
              Un motif ou numéro de demande est requis avant d'ouvrir ce dossier. L'accès sera journalisé.
            </p>
          </div>
        </div>

        <form @submit.prevent="submitAccessRequest" class="space-y-gutter-sm">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Motif / Numéro de demande</label>
            <input
              v-model="accessForm.motif"
              type="text"
              placeholder="Ex: Demande de réinitialisation - Ticket #1234"
              class="w-full min-h-[44px] px-gutter-lg rounded-md border border-border bg-surface text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            :disabled="accessLoading"
            class="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-brand-teal text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-on-surface-variant"
          >
            {{ accessLoading ? 'Vérification...' : 'Demander l\'accès' }}
          </button>
          <div v-if="accessError" class="mt-gutter-md p-gutter-md rounded-md bg-error-container text-on-error-container">
            <span class="font-body text-body-md">{{ accessError }}</span>
          </div>
        </form>
      </div>
    </div>

    <!-- Panel backdrop -->
    <div
      v-if="selectedFamily"
      class="fixed inset-0 z-40 bg-black/40 md:hidden" @click="closePanel"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '~/stores/auth';
import FamilyCard from '~/components/dashboard/FamilyCard.vue';
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';
import { dashboardApi } from '~/utils/api';
import type { FamilyDto } from '~/types/api';

definePageMeta({ middleware: [] });

const authStore = useAuthStore();

const searchQuery = ref('');
const families = ref<FamilyDto[]>([]);
const selectedFamilyId = ref<string | null>(null);
const familyAccessGranted = ref(false);
const accessInfo = ref<{ motif: string; grantedAt: string } | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const accessForm = ref({ motif: '' });
const accessLoading = ref(false);
const accessError = ref<string | null>(null);

const selectedFamily = computed(() =>
  families.value.find((f) => f.id === selectedFamilyId.value) ?? null
);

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
    families.value = await dashboardApi.searchFamilies(searchQuery.value);
  } catch (err: any) {
    error.value = err.message || 'Erreur lors de la recherche';
  } finally {
    loading.value = false;
  }
}

function selectFamily(familyId: string) {
  if (selectedFamilyId.value === familyId && familyAccessGranted.value) {
    closePanel();
    return;
  }
  selectedFamilyId.value = familyId;
  familyAccessGranted.value = false;
  accessInfo.value = null;
  accessForm.value = { motif: '' };
  accessError.value = null;
}

function closePanel() {
  selectedFamilyId.value = null;
  familyAccessGranted.value = false;
  accessInfo.value = null;
  accessForm.value = { motif: '' };
  accessError.value = null;
}

async function submitAccessRequest() {
  if (!selectedFamily.value) return;

  accessLoading.value = true;
  accessError.value = null;

  try {
    const result = await dashboardApi.requestFamilyAccess({
      familyId: selectedFamily.value.id,
      motif: accessForm.value.motif,
    });

    if (result.accessGranted) {
      familyAccessGranted.value = true;
      accessInfo.value = {
        motif: accessForm.value.motif,
        grantedAt: result.expiresAt,
      };
    } else {
      accessError.value = 'L\'accès a été refusé par le serveur.';
    }
  } catch (err: any) {
    accessError.value = err.message || 'Erreur lors de la demande d\'accès';
  } finally {
    accessLoading.value = false;
  }
}

async function handleSuspend(familyId: string) {
  try {
    await dashboardApi.suspendFamily(familyId);
    await searchFamilies();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors de la suspension';
  }
}

async function handleReactivate(familyId: string) {
  try {
    await dashboardApi.reactivateFamily(familyId);
    await searchFamilies();
  } catch (err: any) {
    error.value = err.message || 'Erreur lors de la réactivation';
  }
}

async function openDeviceRevokeDialog(deviceId: string) {
  if (!selectedFamily.value) return;
  const deviceName = selectedFamily.value.devices.find((d) => d.id === deviceId)?.name ?? 'Cet appareil';
  const confirmed = window.confirm(`Révoquer l'appareil "${deviceName}" ? Cette action nécessite une demande vérifiée du parent.`);
  if (confirmed) {
    try {
      await dashboardApi.revokeDevice(selectedFamily.value!.id, deviceId);
      await searchFamilies();
    } catch (err: any) {
      error.value = err.message || 'Erreur lors de la révocation de l\'appareil';
    }
  }
}
</script>