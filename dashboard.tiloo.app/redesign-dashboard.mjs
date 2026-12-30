// Usage, depuis le dossier dashboard.tiloo.app :  node redesign-dashboard.mjs
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const FILES = {
  config: 'nuxt.config.ts',
  css: 'app/assets/css/admin.css',
  layout: 'app/layouts/default.vue',
  sidebar: 'app/components/layout/Sidebar.vue',
  kpi: 'app/components/dashboard/KpiCard.vue',
};
const missing = Object.values(FILES).filter((f) => !existsSync(f));
if (missing.length) {
  console.error('Lancez le script depuis dashboard.tiloo.app. Introuvable : ' + missing.join(', '));
  process.exit(1);
}
const backup = '.redesign-backup-' + Date.now();
for (const f of Object.values(FILES)) {
  mkdirSync(dirname(join(backup, f)), { recursive: true });
  copyFileSync(f, join(backup, f));
}

// ---------- 1. nuxt.config.ts : polices, CSS, couleurs et tailles manquantes ----------
let config = readFileSync(FILES.config, 'utf8');
function patch(marker, anchor, replacement) {
  if (config.includes(marker)) return;
  if (!config.includes(anchor)) return console.warn('À ajouter à la main dans nuxt.config.ts : ' + marker);
  config = config.replace(anchor, () => replacement);
}
patch("'~/assets/css/admin.css'", 'css: [],', "css: ['~/assets/css/admin.css'],");
patch('family=Nunito', 'link: [', "link: [\n        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&family=Commissioner:wght@400;500;600;700&family=Source+Code+Pro:wght@500&display=swap' },");
patch("'success-container'", "primary: '#075865',", "'success-container': '#E3F3EC',\n            'warning-container': '#FCEEDD',\n            'error-container': '#FBE6E6',\n            'on-success-container': '#14573F',\n            'on-warning-container': '#7A3D00',\n            'on-error-container': '#93000A',\n            primary: '#075865',");
patch("'label-xs'", "'display-lg':", "'label-xs': ['11px', { lineHeight: '16px', fontWeight: '600' }],\n            'body-sm': ['13px', { lineHeight: '18px' }],\n            'body-xs': ['12px', { lineHeight: '16px' }],\n            'title-sm': ['16px', { lineHeight: '22px', fontWeight: '700' }],\n            'display-lg':");
writeFileSync(FILES.config, config);

function write(file, content) {
  writeFileSync(file, content.trimStart());
}

// ---------- 2. Styles globaux ----------
write(FILES.css, String.raw`
:root { --brand: #075865; --brand-soft: #e8f3f3; --canvas: #f4f7f8; --surface: #fff; --ink: #172e35; --muted: #63777d; --line: #dce6e8; }
html, body { min-height: 100%; background: var(--canvas); color: var(--ink); font-family: Commissioner, sans-serif; }

/* :where() = spécificité nulle, les classes Tailwind gardent la priorité */
:where(.admin-main) :where(article) { border-radius: 16px; border: 1px solid var(--line); background: var(--surface); }
:where(.admin-main) :where(input:not([type=checkbox]), select, textarea) { border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
.admin-main :is(input, select, textarea):focus { border-color: var(--brand); outline: 3px solid rgb(7 88 101 / 12%); }
:is(a, button, input, select, textarea):focus-visible { outline: 3px solid rgb(7 88 101 / 35%); outline-offset: 2px; }
.admin-content { width: min(100%, 1536px); margin-inline: auto; }

/* En-tête de page à la TailAdmin : titre posé sur le fond, sans carte */
.admin-main .admin-content > .space-y-section > header { border: 0; background: transparent; box-shadow: none; padding: 0; }
.admin-main .admin-content > .space-y-section > header h1 { font-size: 24px; line-height: 32px; }

.admin-main table thead th { padding: 12px 16px; background: #f8fafb; font-weight: 500; }
.admin-main table tbody td { padding: 14px 16px; }

/* Lisibilité : texte blanc sur fond pâle dans les badges et au survol */
.bg-success-container.text-on-success { color: #14573f; }
.bg-warning-container.text-on-warning { color: #7a3d00; }
.bg-error-container.text-on-error { color: #93000a; }
.bg-brand-soft.text-on-primary { color: var(--brand); }
.bg-brand-teal.hover\:bg-brand-soft:hover, .bg-brand-teal.hover\:bg-primary-container:hover,
.bg-primary.hover\:bg-primary-container:hover { background: #0a6c7b; }

.admin-skeleton { background: #e8eef0; animation: pulse 1.5s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .5; } }
@media (prefers-reduced-motion: reduce) { .admin-skeleton { animation: none; } }

@media (max-width: 767px) {
  .admin-main table, .admin-main tbody { display: block; width: 100%; }
  .admin-main thead { display: none; }
  .admin-main tr { display: block; margin-bottom: 12px; padding: 12px; border: 1px solid var(--line); border-radius: 12px; }
  .admin-main table tbody td { display: grid; grid-template-columns: 40% minmax(0, 1fr); gap: 12px; padding: 6px 0; overflow-wrap: anywhere; }
  .admin-main td::before { content: attr(data-label); color: var(--muted); font-size: 12px; font-weight: 600; }
}
`);

// ---------- 3. Gabarit : barre latérale repliable + barre supérieure ----------
write(FILES.layout, `
<template>
  <div class="min-h-screen bg-canvas text-ink">
    <Sidebar :is-open="mobileOpen" :collapsed="collapsed" @close="mobileOpen = false" />
    <div v-if="mobileOpen" class="fixed inset-0 bg-black/40 z-30 md:hidden" @click="mobileOpen = false" />

    <div class="flex min-h-screen flex-col transition-[margin] duration-200" :class="collapsed ? 'md:ml-[88px]' : 'md:ml-[280px]'">
      <header class="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-gutter-md border-b border-border bg-surface px-gutter-lg md:px-gutter-xl">
        <button type="button" class="flex h-11 w-11 items-center justify-center rounded-sm border border-border text-muted-text hover:bg-canvas" aria-label="Afficher ou réduire le menu" @click="toggle">
          <span class="material-symbols-outlined">menu</span>
        </button>
        <div class="flex items-center gap-gutter-md">
          <div class="hidden sm:block text-right">
            <p class="font-label text-label-sm text-ink">{{ authStore.guardianEmail }}</p>
            <p class="font-label text-label-xs text-muted-text">{{ authStore.guardianRole }}</p>
          </div>
          <span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft font-title text-title-sm text-brand-teal">{{ initial }}</span>
          <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-text hover:bg-canvas" aria-label="Déconnexion" @click="logout">
            <span class="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </header>

      <main class="admin-main flex-1 p-gutter-lg md:p-gutter-xl">
        <div class="admin-content"><slot /></div>
      </main>
      <footer class="border-t border-border px-gutter-xl py-gutter-md font-label text-label-sm text-muted-text">
        TILOO Admin — Données agrégées, aucune donnée nominative d’enfant affichée
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { navigateTo } from '#app';
import Sidebar from '~/components/layout/Sidebar.vue';
import { useAuthStore } from '~/stores/auth';

const authStore = useAuthStore();
const mobileOpen = ref(false);
const collapsed = ref(false);
const initial = computed(() => (authStore.guardianEmail ?? '?').charAt(0).toUpperCase());

function toggle() {
  if (window.matchMedia('(min-width: 768px)').matches) collapsed.value = !collapsed.value;
  else mobileOpen.value = !mobileOpen.value;
}

async function logout() {
  await authStore.logout();
  await navigateTo('/connexion');
}
</script>
`);

// ---------- 4. Barre latérale : on garde votre script, on remplace le template ----------
let sidebar = readFileSync(FILES.sidebar, 'utf8');
sidebar = sidebar.slice(0, sidebar.indexOf('<template>'))
  .replace('defineProps<{ isOpen: boolean }>', 'defineProps<{ isOpen: boolean; collapsed?: boolean }>')
  // cette permission n'existe pas côté API : le lien était caché au rôle exploitation
  .replace("'operations:announcements:read'", "'operations:announcements:create'");
write(FILES.sidebar, sidebar + `<template>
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
`);

// ---------- 5. Carte d'indicateur ----------
let kpi = readFileSync(FILES.kpi, 'utf8');
kpi = kpi.slice(0, kpi.indexOf('<template>'));
write(FILES.kpi, kpi + `<template>
  <article class="rounded-lg border border-border bg-surface p-gutter-xl">
    <span class="flex h-12 w-12 items-center justify-center rounded-sm bg-brand-soft text-brand-teal">
      <span class="material-symbols-outlined text-[24px]" aria-hidden="true">{{ getIcon(kpi.indicator) }}</span>
    </span>
    <p class="mt-gutter-xl font-body text-body-md text-muted-text">{{ getTitle(kpi.indicator) }}</p>
    <p class="mt-gutter-xs font-headline text-headline-lg text-ink">{{ formatValue(kpi) }}</p>
    <p v-if="kpi.masked" class="mt-gutter-xs font-label text-label-xs text-brand-teal">Masqué (seuil de confidentialité)</p>
    <p class="mt-gutter-sm font-label text-label-xs text-muted-text">Mis à jour le {{ formatDate(kpi.dateDerniereActualisation) }}</p>
  </article>
</template>
`);

console.log('Refonte appliquée. Sauvegarde des originaux dans ' + backup);
