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
const props = defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: [] }>();

const sidebarItems = computed(() => [
  {
    group: 'Pilotage',
    items: [
      { label: 'Vue d\'ensemble', icon: 'dashboard', to: '/dashbord/decision', permission: 'dashboard:read' },
    ],
  } as SidebarGroup,
  {
    group: 'Exploitation',
    items: [
      { label: 'Supervision', icon: 'monitoring', to: '/dashbord/operations', permission: 'operations:health:read' },
      { label: 'Annonces de service', icon: 'announcement', to: '/dashbord/announcements', permission: 'operations:announcements:read' },
    ],
  } as SidebarGroup,
  {
    group: 'Gestion',
    items: [
      { label: 'Familles et appareils', icon: 'family_restroom', to: '/dashbord/families', permission: 'family:search' },
      { label: 'Équipe et habilitations', icon: 'people', to: '/dashbord/team', permission: 'team:read' },
      { label: 'Support', icon: 'support', to: '/dashbord/support', permission: 'ticket:read' },
    ],
  } as SidebarGroup,
  {
    group: 'Contenus',
    items: [
      { label: 'Contenus éducatifs', icon: 'school', to: '/dashbord/education', permission: 'content:read' },
      { label: 'Sites et applications', icon: 'public', to: '/dashbord/sites', permission: 'site:read' },
    ],
  } as SidebarGroup,
  {
    group: 'Gouvernance',
    items: [
      { label: 'Conformité et RGPD', icon: 'gavel', to: '/dashbord/compliance', permission: 'compliance:request:read' },
      { label: 'Audit et sécurité', icon: 'history', to: '/dashbord/audit', permission: 'audit:read' },
      { label: 'Double authentification', icon: 'security', to: '/dashbord/mfa', permission: 'mfa:configure' },
    ],
  } as SidebarGroup,
] as SidebarGroup[]);

const hasPermission = (permission?: string): boolean => {
  if (!permission) return true;
  const roles = authStore.guardianRoles;
  if (roles.length === 0) return false;
  const rolePermissions: Record<string, string[]> = {
    super_administrator: ['*'],
    editeur: ['content:read', 'content:create', 'content:update', 'site:read', 'site:create', 'site:update', 'site:delete'],
    validateur: ['content:read', 'content:publish', 'content:withdraw', 'content:preview', 'site:read', 'site:report:read', 'site:report:process'],
    support: ['family:search', 'family:read', 'family:suspend', 'family:reactivate', 'device:revoke', 'family:email:resend', 'ticket:read', 'ticket:create', 'ticket:respond', 'ticket:assign', 'ticket:status:change', 'site:report:read', 'site:report:process'],
    responsable_donnees: ['family:search', 'family:read', 'compliance:request:read', 'compliance:request:create', 'compliance:request:process', 'compliance:identity:verify', 'compliance:delete', 'compliance:retention:read', 'compliance:versions:manage', 'compliance:registry:read', 'compliance:incidents:read', 'compliance:providers:read'],
    exploitation: ['dashboard:read', 'operations:health:read', 'operations:sync:read', 'operations:notifications:read', 'operations:backups:read', 'operations:versions:read', 'operations:announcements:create'],
  };
  return roles.some((role) => {
    const perms = rolePermissions[role] ?? [];
    return perms.includes('*') || perms.includes(permission);
  });
};

const isActive = (to: string): boolean => {
  return route.path === to || (to !== '/dashbord/decision' && route.path.startsWith(to));
};
</script>

<template>
  <aside
    class="admin-sidebar fixed left-0 top-0 bottom-0 w-64 bg-surface border-r border-border/60 z-40 md:z-20 transform transition-transform duration-200"
    :class="props.isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
  >
    <div class="flex flex-col h-full">
      <!-- Logo -->
      <div class="admin-sidebar-brand flex items-center gap-gutter-sm px-gutter-lg py-gutter-lg bg-surface border-b border-border/60 min-h-[68px]">
        <div class="w-8 h-8 rounded-full bg-brand-teal text-on-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">admin_panel_settings</span>
        </div>
        <div class="flex flex-col">
          <span class="font-title text-title-sm text-ink font-semibold">TILOO Admin</span>
          <span class="font-label text-label-xs text-muted-text">Console d'administration</span>
        </div>
      </div>

      <!-- Menu items -->
      <nav aria-label="Navigation principale" class="flex-1 overflow-y-auto py-gutter-sm">
        <template v-for="group of sidebarItems">
          <div
            v-if="group.items.some((item) => item && hasPermission(item.permission))"
            class="px-gutter-sm mb-gutter-sm"
          >
            <h3 class="px-gutter-md py-gutter-xs font-label text-label-sm text-muted-text uppercase tracking-wider">
              {{ group.group }}
            </h3>
            <ul>
              <template v-for="item of group.items" :key="item.to">
                <li v-if="item && hasPermission(item.permission)">
                  <NuxtLink
                    :to="item.to"
                    @click="emit('close')"
                    :aria-current="isActive(item.to) ? 'page' : undefined"
                    :class="
                      {
                        'flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md font-label text-label-sm transition-colors hover:bg-surface-container-low border-l-2': true,
                        'bg-brand-soft text-brand-teal border-l-brand-teal': isActive(item.to),
                        'text-muted-text border-l-transparent': !isActive(item.to)
                      }
                    "
                  >
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">{{ item.icon }}</span>
                    <span>{{ item.label }}</span>
                  </NuxtLink>
                </li>
              </template>
            </ul>
          </div>
        </template>
      </nav>

      <!-- Footer -->
      <div class="px-gutter-lg py-gutter-lg border-t border-border/60 bg-surface">
        <div class="flex items-center gap-gutter-sm">
          <div class="w-8 h-8 rounded-full bg-outline-variant/60 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[16px] text-muted-text" aria-hidden="true">person</span>
          </div>
          <div class="flex flex-col">
            <p class="font-label text-label-sm text-ink truncate">{{ authStore.guardianEmail }}</p>
            <p class="font-label text-label-xs text-muted-text truncate">{{ authStore.guardianRole }}</p>
          </div>
        </div>
        <button
          @click="authStore.logout()"
          class="w-full mt-gutter-md px-gutter-md py-gutter-sm rounded-md border border-border text-label-sm font-label text-ink hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[16px] mr-gutter-sm" aria-hidden="true">logout</span>
          Déconnexion
        </button>
      </div>
    </div>
  </aside>

</template>
