<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
import { computed } from 'vue';
import { useRoute } from '#app';

interface SidebarItem {
  label: string;
  icon: string;
  to: string;
  permission: string;
}

interface SidebarGroup {
  group: string;
  items: SidebarItem[];
}

const authStore = useAuthStore();
const route = useRoute();

const sidebarItems = computed(() => [
  {
    group: 'Décision',
    items: [
      { label: 'Tableau de bord', icon: 'dashboard', to: '/dashbord/decision', permission: 'dashboard:read' },
    ],
  } as SidebarGroup,
  {
    group: 'Opérations',
    items: [
      { label: 'Supervision', icon: 'monitoring', to: '/dashbord/operations', permission: 'operations:health:read' },
    ],
  } as SidebarGroup,
  {
    group: 'Administration',
    items: [
      { label: 'Équipe et habilitations', icon: 'people', to: '/dashbord/team', permission: 'team:read' },
      { label: 'Familles et appareils', icon: 'family_restroom', to: '/dashbord/families', permission: 'family:search' },
      { label: 'Contenus éducatifs', icon: 'school', to: '/dashbord/education', permission: 'content:read' },
      { label: 'Sites et applications', icon: 'public', to: '/dashbord/sites', permission: 'site:read' },
      { label: 'Support', icon: 'support', to: '/dashbord/support', permission: 'ticket:read' },
      { label: 'Conformité et RGPD', icon: 'gavel', to: '/dashbord/compliance', permission: 'compliance:request:read' },
      { label: 'Audit et sécurité', icon: 'history', to: '/dashbord/audit', permission: 'audit:read' },
      { label: 'MFA', icon: 'security', to: '/dashbord/mfa', permission: 'mfa:configure' },
    ],
  } as SidebarGroup,
] as SidebarGroup[]);

const hasPermission = (permission?: string): boolean => {
  if (!permission) return true;
  const role = authStore.guardianRole;
  if (!role) return false;
  const rolePermissions: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: ['content:read', 'content:create', 'content:update', 'site:read', 'site:create', 'site:update', 'site:delete'],
    validateur: ['content:read', 'content:publish', 'content:withdraw', 'content:preview', 'site:read', 'site:report:read', 'site:report:process'],
    support: ['family:search', 'family:read', 'family:suspend', 'family:reactivate', 'device:revoke', 'family:email:resend', 'ticket:read', 'ticket:create', 'ticket:respond', 'ticket:assign', 'ticket:status:change', 'site:report:read', 'site:report:process'],
    responsable_donnees: ['family:search', 'family:read', 'compliance:request:read', 'compliance:request:create', 'compliance:request:process', 'compliance:identity:verify', 'compliance:delete', 'compliance:retention:read', 'compliance:versions:manage', 'compliance:registry:read', 'compliance:incidents:read', 'compliance:providers:read'],
    exploitation: ['dashboard:read', 'operations:health:read', 'operations:sync:read', 'operations:notifications:read', 'operations:backups:read', 'operations:versions:read', 'operations:announcements:create'],
  };
  const perms = rolePermissions[role] ?? [];
  if (perms.includes('*')) return true;
  return perms.includes(permission);
};

const isActive = (to: string): boolean => {
  return route.path === to || (to !== '/dashbord/decision' && route.path.startsWith(to));
};
</script>

<template>
  <aside class="sidebar fixed left-0 top-[64px] bottom-0 w-64 bg-surface-container-low border-r border-outline-variant/60 z-20 transform transition-transform duration-200" :class="{ '-translate-x-full': isSidebarCollapsed }">
    <div class="flex flex-col h-full">
      <!-- Logo -->
      <div class="flex items-center gap-gutter-sm px-gutter-md py-gutter-lg bg-surface-container-lowest border-b border-outline-variant/60">
        <div class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">admin_panel_settings</span>
        </div>
        <span class="font-title text-title-sm text-on-surface font-semibold">TILOO Admin</span>
      </div>

      <!-- Menu items -->
      <nav class="flex-1 overflow-y-auto py-gutter-sm">
        <template v-for="group of sidebarItems">
          <div
            v-if="group.items.some((item) => item && hasPermission(item.permission))"
            class="px-gutter-sm mb-gutter-sm"
          >
            <h3 class="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
              {{ group.group }}
            </h3>
            <ul>
              <li
                v-for="item of group.items"
                v-if="item && hasPermission(item.permission)"
                :key="item.to"
              >
                <NuxtLink
                  :to="item.to"
                  :class="{ 'bg-primary text-on-primary': isActive(item.to), 'text-on-surface-variant': !isActive(item.to) }"
                  class="flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-lg font-label text-label-sm transition-colors hover:bg-surface-container-low"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>
        </template>
      </nav>

      <!-- Footer -->
      <div class="px-gutter-md py-gutter-lg border-t border-outline-variant/60 bg-surface-container-lowest">
        <div class="flex items-center gap-gutter-sm">
          <div class="w-8 h-8 rounded-full bg-outline-variant/60 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden="line">person</span>
          </div>
          <div class="flex flex-col">
            <p class="font-label text-label-sm text-on-surface truncate">{{ authStore.guardianEmail }}</p>
            <p class="font-label text-label-xs text-on-surface-variant truncate">{{ authStore.guardianRole }}</p>
          </div>
        </div>
        <button
          @click="authStore.logout()"
          class="w-full mt-gutter-md px-gutter-md py-gutter-sm rounded-lg border border-outline-variant text-label-sm font-label text-on-surface hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px] mr-gutter-sm" aria-hidden="true">logout</span>
          Déconnexion
        </button>
      </div>
    </div>
  </aside>

  <!-- Overlay -->
  <div v-if="isSidebarOpen" class="fixed inset-0 bg-black/50 z-10" @click="toggleSidebar"></div>
</template>

<script lang="ts">
const isSidebarOpen = ref(false);
const isSidebarCollapsed = computed(() => !isSidebarOpen.value);

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value;
}
</script>

<style>
.sidebar {
  display: none;
}
@media (min-width: 1024px) {
  .sidebar {
    display: block;
  }
}
</style>
