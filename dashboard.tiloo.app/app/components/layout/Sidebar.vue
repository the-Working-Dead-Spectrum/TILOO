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
const props = defineProps<{ isOpen: boolean; collapsed?: boolean }>();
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
      { label: 'Annonces de service', icon: 'announcement', to: '/dashbord/announcements', permission: 'operations:announcements:create' },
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
    class="fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-border bg-surface transition-all duration-200"
    :class="[props.isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0', props.collapsed ? 'md:w-[88px]' : '']"
  >
    <div class="flex h-[72px] shrink-0 items-center gap-gutter-md px-gutter-xl">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-brand-teal text-on-primary">
        <span class="material-symbols-outlined">admin_panel_settings</span>
      </span>
      <span class="font-title text-title-md text-ink" :class="{ 'md:hidden': props.collapsed }">TILOO Admin</span>
    </div>

    <nav aria-label="Navigation principale" class="flex-1 overflow-y-auto px-gutter-lg py-gutter-md">
      <template v-for="group of sidebarItems" :key="group.group">
        <div v-if="group.items.some((i) => hasPermission(i.permission))" class="mb-gutter-xl">
          <h3 class="mb-gutter-sm px-gutter-md font-label text-label-sm text-muted-text" :class="{ 'md:hidden': props.collapsed }">{{ group.group }}</h3>
          <ul class="space-y-gutter-xs">
            <template v-for="item of group.items" :key="item.to">
              <li v-if="hasPermission(item.permission)">
                <NuxtLink
                  :to="item.to"
                  :title="item.label"
                  :aria-label="item.label"
                  :aria-current="isActive(item.to) ? 'page' : undefined"
                  class="flex min-h-11 items-center gap-gutter-md rounded-sm px-gutter-md font-label text-label-lg transition-colors"
                  :class="[isActive(item.to) ? 'bg-brand-soft text-brand-teal' : 'text-ink hover:bg-canvas', props.collapsed ? 'md:justify-center' : '']"
                  @click="emit('close')"
                >
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">{{ item.icon }}</span>
                  <span :class="{ 'md:hidden': props.collapsed }">{{ item.label }}</span>
                </NuxtLink>
              </li>
            </template>
          </ul>
        </div>
      </template>
    </nav>
  </aside>
</template>
