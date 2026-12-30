<template>
  <div class="space-y-section">
    <header class="mb-gutter-lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div>
          <h1 class="font-headline text-headline-lg text-ink">Équipe et habilitations</h1>
          <p class="font-body text-body-md text-muted-text mt-gutter-xs">
            Gestion des administrateurs, des rôles et des sessions.
          </p>
        </div>

        <button
          @click="showInviteDialog = true"
          :disabled="!hasPermission('team:invite')"
          class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span>
          Inviter un admin
        </button>
      </div>
    </header>

    <LoadingSkeleton v-if="teamLoading" variant="rows" :count="5" />

    <div v-else-if="teamError" class="rounded-lg p-gutter-md bg-error-container text-on-error-container">
      <span class="font-body text-body-md">{{ teamError }}</span>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <!-- Team members list -->
      <div class="lg:col-span-2">
        <article class="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm">
          <h2 class="font-title text-title-md text-ink mb-gutter-md">Administrateurs</h2>

          <div v-if="members.length === 0" class="py-gutter-xl text-center">
            <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="true">people_outline</span>
            <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucun administrateur trouvé.</p>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-border">
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-muted-text">Email</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-muted-text">Rôles</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-muted-text">État</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-muted-text">MFA</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-muted-text">Dernière connexion</th>
                  <th class="pb-gutter-md pb-gutter-sm font-label text-label-sm text-muted-text">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="member of members" :key="member.id" class="border-b border-border/60 hover:bg-surface-container-low transition-colors">
                  <td data-label="Email" class="py-gutter-sm font-body text-body-md text-ink">{{ member.email }}</td>
                  <td data-label="Rôles" class="py-gutter-sm">
                    <span
                      v-for="role of member.roles"
                      :key="role"
                      class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                      :class="{
                        'bg-brand-soft text-on-primary': role === 'super_administrator',
                        'bg-surface-container-low text-muted-text': role !== 'super_administrator'
                      }"
                    >
                      {{ role }}
                    </span>
                  </td>
                  <td data-label="État" class="py-gutter-sm">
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
                  <td data-label="MFA" class="py-gutter-sm">
                    <span
                      :class="{
                        'bg-success text-on-success': member.mfaEnabled,
                        'bg-surface-container-low text-muted-text': !member.mfaEnabled
                      }"
                      class="px-gutter-xs py-gutter-xs rounded-full text-xs font-label"
                    >
                      {{ member.mfaEnabled ? 'Activé' : 'Non configuré' }}
                    </span>
                  </td>
                  <td data-label="Dernière connexion" class="py-gutter-sm font-body text-body-md text-muted-text">
                    {{ member.lastLoginAt ? new Date(member.lastLoginAt).toLocaleDateString('fr-FR') : 'Jamais' }}
                  </td>
                  <td data-label="Actions" class="py-gutter-sm">
                    <button
                      v-if="hasPermission('team:deactivate')"
                      @click="toggleMember(member)"
                      class="px-gutter-sm py-gutter-xs rounded-lg border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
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

      <!-- Sessions -->
      <div class="lg:col-span-1">
        <article class="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm sticky top-gutter-lg">
          <h2 class="font-title text-title-md text-ink mb-gutter-md">Sessions actives</h2>
          <div v-if="sessions.length === 0" class="py-gutter-xl text-center">
            <span class="material-symbols-outlined text-[48px] text-outline-variant" aria-hidden="line">logout</span>
            <p class="mt-gutter-md font-body text-body-md text-muted-text">Aucune session active.</p>
          </div>
          <div v-else class="space-y-gutter-sm">
            <div
              v-for="session of sessions"
              :key="session.id"
              class="p-gutter-sm rounded-lg border border-border/60 bg-surface-container-low"
            >
              <p class="font-label text-label-sm text-ink">{{ session.email }}</p>
              <p class="font-label text-label-xs text-muted-text">
                {{ session.isCurrent ? 'Cette session' : 'Session distante' }} · {{ new Date(session.lastActivityAt).toLocaleString('fr-FR') }}
              </p>
              <button
                v-if="!session.isCurrent"
                @click="revokeSession(session.id)"
                class="mt-gutter-xs px-gutter-sm py-gutter-xs rounded-lg border border-error text-error font-label text-label-xs hover:bg-error-container transition-colors"
              >
                <span class="material-symbols-outlined text-[14px]" aria-hidden="true">logout</span>
                Révoquer
              </button>
            </div>
          </div>
        </article>
      </div>
      <aside class="lg:col-span-1">
        <article class="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm sticky top-gutter-lg">
          <h2 class="font-title text-title-md text-ink mb-gutter-md">Rôles disponibles</h2>
          <ul class="space-y-gutter-sm">
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-brand-teal mt-gutter-xs" aria-hidden="true">manage_accounts</span>
              <span class="font-body text-body-md text-ink">Super administrateur</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">edit</span>
              <span class="font-body text-body-md text-ink">Éditeur</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">verified</span>
              <span class="font-body text-body-md text-ink">Validateur</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">help</span>
              <span class="font-body text-body-md text-ink">Support</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">security</span>
              <span class="font-body text-body-md text-ink">Responsable des données</span>
            </li>
            <li class="flex items-start gap-gutter-sm">
              <span class="material-symbols-outlined text-[16px] text-outline-variant mt-gutter-xs" aria-hidden="true">engineering</span>
              <span class="font-body text-body-md text-ink">Exploitation</span>
            </li>
          </ul>
        </article>
      </aside>
    </div>

    <!-- Invite dialog -->
    <div v-if="showInviteDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="showInviteDialog = false"></div>
      <article class="relative z-10 bg-surface border border-border/60 rounded-xl p-gutter-xl shadow-lg w-full max-w-md">
        <h2 class="font-headline text-headline-md text-ink mb-gutter-lg">Inviter un administrateur</h2>
        <form @submit.prevent="handleInvite" class="space-y-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">E-mail</label>
            <input
              v-model="inviteForm.email"
              type="email"
              placeholder="admin@tiloo.app"
              class="w-full min-h-[44px] px-gutter-lg rounded-full border border-border bg-surface-container-low text-ink font-body text-body-md focus:outline-none focus:ring-0 transition-colors"
              required
            />
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label class="font-label text-label-sm text-ink">Rôles</label>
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
                  class="rounded border-border text-brand-teal focus:ring-0"
                />
                <span class="font-body text-body-md text-ink">{{ role }}</span>
              </label>
            </div>
          </div>
          <div class="flex justify-end gap-gutter-sm pt-gutter-md">
            <button
              type="button"
              @click="showInviteDialog = false"
              class="px-gutter-md py-gutter-sm rounded-lg border border-border text-label-sm font-label text-muted-text hover:bg-surface-container-low transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="inviteLoading"
              class="px-gutter-md py-gutter-sm rounded-lg bg-brand-teal text-on-primary font-label text-label-sm hover:bg-brand-soft transition-colors disabled:bg-surface-container-low disabled:text-muted-text"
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
import LoadingSkeleton from '~/components/ui/LoadingSkeleton.vue';
import { dashboardApi } from '~/utils/api';
import type { TeamMemberDto } from '~/types/api';
import type { AdminSessionDto } from '~/types/api';

definePageMeta({ middleware: [] });

const authStore = useAuthStore();

const members = ref<TeamMemberDto[]>([]);
const sessions = ref<AdminSessionDto[]>([]);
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
  await loadSessions();
});

async function loadMembers() {
  teamLoading.value = true;
  teamError.value = null;
  try {
    members.value = await dashboardApi.getTeamMembers();
  } catch (err: any) {
    teamError.value = err.message || 'Erreur lors du chargement de l\'équipe';
  } finally {
    teamLoading.value = false;
  }
}

async function loadSessions() {
  try {
    sessions.value = await dashboardApi.getAdminSessions();
  } catch {
    // Sessions are optional - ignore errors
  }
}

async function handleInvite() {
  inviteLoading.value = true;
  try {
    await dashboardApi.inviteTeamMember(inviteForm.value);
    showInviteDialog.value = false;
    inviteForm.value = { email: '', roles: [] };
    await loadMembers();
  } catch (err: any) {
    teamError.value = err.message || 'Erreur lors de l\'invitation';
  } finally {
    inviteLoading.value = false;
  }
}

async function toggleMember(member: TeamMemberDto) {
  try {
    if (member.isActive) {
      await dashboardApi.deactivateTeamMember(member.id);
    } else {
      await dashboardApi.reactivateTeamMember(member.id);
    }
    await loadMembers();
  } catch (err: any) {
    teamError.value = err.message || 'Erreur lors de la modification';
  }
}

async function revokeSession(sessionId: string) {
  if (!window.confirm('Révoquer cette session ? L\'administrateur sera déconnecté.')) return;
  try {
    await dashboardApi.revokeAdminSession(sessionId);
    await loadSessions();
  } catch (err: any) {
    teamError.value = err.message || 'Erreur lors de la révocation de la session';
  }
}
</script>
