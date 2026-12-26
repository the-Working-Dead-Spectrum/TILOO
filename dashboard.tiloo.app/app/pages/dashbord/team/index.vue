<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-on-surface">Équipe et habilitations</h1>
          <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Gestion des administrateurs, des rôles et des sessions.
          </p>
        </div>

        <button
          @click="showInviteDialog = true"
          :disabled="!hasPermission('team:invite')"
          class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-on-surface-variant"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span>
          Inviter un admin
        </button>
      </div>
    </header>

    <div v-if="teamLoading" class="flex items-center justify-center py-gutter-xl">
      <span class="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">hourglass_empty</span>
    </div>

    <div v-else-if="teamError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ teamError }}</span>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <!-- Team members list -->
      <div class="lg:col-span-2">
        <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm">
          <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Administrateurs</h2>

          <div v-if="members.length === 0" class="py-gutter-xl text-center">
            <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">people_outline</span>
            <p class="mt-gutter-md font-body text-body-md text-on-surface-variant">Aucun administrateur trouvé.</p>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-outline-variant">
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-on-surface-variant">Email</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-on-surface-variant">Rôles</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-on-surface-variant">État</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-on-surface-variant">MFA</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-on-surface-variant">Dernière connexion</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-on-surface-variant">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="member of members" :key="member.id" class="border-b border-outline-variant/60 hover:bg-surface-container-low transition-colors">
                  <td class="py-gutter-sm font-body text-body-md text-on-surface">{{ member.email }}</td>
                  <td class="py-gutter-sm">
                    <span
                      v-for="role of member.roles"
                      :key="role"
                      class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                      :class="{
                        'bg-primary-container text-on-primary': role === 'super_administrator',
                        'bg-surface-container-low text-on-surface-variant': role !== 'super_administrator'
                      }"
                    >
                      {{ role }}
                    </span>
                  </td>
                  <td class="py-gutter-sm">
                    <span
                      :class="{
                        'text-success': member.isActive,
                        'text-error': !member.isActive
                      }"
                      class="font-label text-label-sm"
                    >
                      {{ member.isActive ? 'Actif' : 'Désactivé' }}
                    </span>
                  </td>
                  <td class="py-gutter-sm">
                    <span
                      :class="{
                        'bg-success text-on-success': member.mfaEnabled,
                        'bg-outline-variant text-on-surface-variant': !member.mfaEnabled
                      }"
                      class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                    >
                      {{ member.mfaEnabled ? 'Activé' : 'Non configuré' }}
                    </span>
                  </td>
                  <td class="py-gutter-sm font-body text-body-md text-on-surface-variant">
                    {{ member.lastLoginAt ? new Date(member.lastLoginAt).toLocaleDateString('fr-FR') : 'Jamais' }}
                  </td>
                  <td class="py-gutter-sm">
                    <button
                      v-if="hasPermission('team:deactivate')"
                      @click="toggleMember(member)"
                      class="px-gutter-sm py-gutter-xs rounded-lg border border-outline-variant text-label-sm font-label text-on-surface-variant hover:bg-surface-container-low transition-colors"
                    >
                      {{ member.isActive ? 'Désactiver' : 'Réactiver' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </div>

      <!-- Roles legend -->
      <aside class="lg:col-span-1">
        <article class="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-sm sticky top-gutter-lg">
          <h2 class="font-title text-title-md text-on-surface mb-gutter-md">Rôles disponibles</h2>
          <ul class="space-y-gutter-sm">
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-primary mt-gutter-xs" aria-hidden="true">manage_accounts</span>
              <span class="font-body text-body-md text-on-surface">Super administrateur</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">edit</span>
              <span class="font-body text-body-md text-on-surface">Éditeur</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">verified</span>
              <span class="font-body text-body-md text-on-surface">Validateur</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">help</span>
              <span class="font-body text-body-md text-on-surface">Support</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">security</span>
              <span class="font-body text-body-md text-on-surface">Responsable des données</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">engineering</span>
              <span class="font-body text-body-md text-on-surface">Exploitation</span>
            </li>
          </ul>
        </article>
      </aside>
    </div>

    <!-- Invite dialog -->
    <div v-if="showInviteDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="showInviteDialog = false"></div>
      <article class="relative z-10 bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-on-surface mb-gutter-lg">Inviter un administrateur</h2>
        <form @submit.prevent="handleInvite" class="space-y-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">E-mail</label>
            <input
              v-model="inviteForm.email"
              type="email"
              placeholder="admin@tiloo.app"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-on-surface">Rôles</label>
            <div class="flex flex-wrap gap-gutter-xs">
              <label
                v-for="role in availableRoles"
                :key="role"
                class="flex items-center gap-gutter-xs cursor-pointer"
              >
                <input
                  type="checkbox"
                  :value="role"
                  v-model="inviteForm.roles"
                  class="rounded border-outline-variant text-primary focus:ring-0"
                />
                <span class="font-body text-body-md text-on-surface">{{ role }}</span>
              </label>
            </div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-md">
            <button
              type="button"
              @click="showInviteDialog = false"
              class="px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface-variant hover:bg-surface-container-low transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="inviteLoading"
              class="px-gutter-md py-gutter-sm rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-primary-container transition-colors disabled:bg-outline-variant disabled:text-on-surface-variant"
            >
              Inviter
            </button>
          </div>
        </form>
        </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '~/stores/auth';
import { useDashboardStore } from '~/stores/dashboard';

definePageMeta({ middleware: [] });

const authStore = useAuthStore();
const dashboardStore = useDashboardStore();

const members = ref<any[]>([]);
const teamLoading = ref(false);
const teamError = ref<string | null>(null);
const showInviteDialog = ref(false);
const inviteLoading = ref(false);
const inviteForm = ref({
  email: '',
  roles: [] as string[],
});

const availableRoles = computed(() => [
  'super_administrator',
  'editeur',
  'validateur',
  'support',
  'responsable_donnees',
  'exploitation',
]);

const hasPermission = (permission: string): boolean => {
  const role = authStore.guardianRole;
  const rolePermissions: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: [],
    validateur: [],
    support: [],
    responsable_donnees: [],
    exploitation: [],
  };
  const perms = rolePermissions[role] ?? [];
  return perms.includes('*') || perms.includes(permission);
};

onMounted(async () => {
  await loadMembers();
});

async function loadMembers() {
  teamLoading.value = true;
  teamError.value = null;
  try {
    // Call API to list team members
    const { $fetch } = useNuxtApp();
    const idToken = useRuntimeConfig().public.apiBase
      ? (window as any).localStorage?.getItem('id_token')
      : null;
    const res = await $fetch('/api/v1/admin/team', {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    members.value = res;
  } catch (err: any) {
    teamError.value = err?.message || 'Erreur lors du chargement de l\'équipe';
  } finally {
    teamLoading.value = false;
  }
}

async function handleInvite() {
  inviteLoading.value = true;
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch('/api/v1/admin/team/invitations', {
      method: 'POST',
      body: inviteForm.value,
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    showInviteDialog.value = false;
    inviteForm.value = { email: '', roles: [] };
    await loadMembers();
  } catch (err: any) {
    teamError.value = err?.message || 'Erreur lors de l\'invitation';
  } finally {
    inviteLoading.value = false;
  }
}

async function toggleMember(member: any) {
  try {
    const { $fetch } = useNuxtApp();
    const idToken = (window as any).localStorage?.getItem('id_token');
    await $fetch(`/api/v1/admin/team/${member.id}/${member.isActive ? 'deactivate' : 'reactivate'}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    await loadMembers();
  } catch (err: any) {
    teamError.value = err?.message || 'Erreur lors de la modification';
  }
}
</script>
