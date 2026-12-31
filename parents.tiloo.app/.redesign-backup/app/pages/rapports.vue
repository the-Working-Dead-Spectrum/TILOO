<template>
  <default-layout
    page-title="Rapports"
    page-subtitle="Statistiques d&#39;utilisation"
    page-icon="bar_chart"
    page-description="Consultez les rapports de temps d&#39;écran et d&#39;activité de votre famille."
  >
    <!-- Filtres -->
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md mb-gutter-lg">
      <div>
        <h3 class="font-headline text-headline-md text-on-surface">Filtres</h3>
      </div>
      <div class="flex items-center gap-gutter-sm">
        <select class="min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0">
          <option>Tous les enfants</option>
        </select>
        <select class="min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0">
          <option>Tous les appareils</option>
        </select>
        <select class="min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0">
          <option>7 derniers jours</option>
          <option>30 derniers jours</option>
          <option>Ce mois</option>
        </select>
      </div>
    </header>

    <!-- Indicateurs clés -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-gutter-lg mb-gutter-lg">
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Temps total aujourd&#39;hui</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">3h 42min</span>
      </article>
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Enfants actifs</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">2 / 2</span>
      </article>
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Demandes cette semaine</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">5</span>
      </article>
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Appareils en ligne</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">2 / 3</span>
      </article>
    </div>

    <!-- Graphique temps total par jour -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm mb-gutter-lg">
      <h3 class="font-headline text-headline-sm text-on-surface mb-gutter-lg">Temps d&#39;écran par jour</h3>
      <div class="flex items-end gap-gutter-sm h-64">
        <div
          v-for="day in weeklyData"
          :key="day.day"
          class="flex-1 flex flex-col items-center gap-gutter-xs"
        >
          <div
            class="w-full bg-primary rounded-t-lg transition-all duration-300"
            :style="{ height: day.height + '%' }"
          ></div>
          <span class="font-label text-label-sm text-on-surface-variant">{{ day.day }}</span>
        </div>
      </div>
      <p class="font-label text-label-sm text-on-surface-variant mt-gutter-sm">
        Données conservées 90 jours. Certains jours peuvent être hachurés en cas de synchronisation incomplète.
      </p>
    </article>

    <!-- Temps par application -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm mb-gutter-lg">
      <h3 class="font-headline text-headline-sm text-on-source text-on-surface mb-gutter-lg">Temps par application</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-outline-variant/40">
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm">Application</th>
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Temps</th>
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Pourcentage</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/40">
            <tr
              v-for="app in appUsage"
              :key="app.name"
              class="py-gutter-sm"
            >
              <td class="font-body text-body-sm text-on-surface">{{ app.name }}</td>
              <td class="font-mono text-mono-sm text-on-surface text-right">{{ app.minutes }} min</td>
              <td class="font-mono text-mono-sm text-on-surface text-right">{{ app.percent }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>

    <!-- Par enfant -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
      <h3 class="font-headline text-headline-sm text-on-source text-on-surface mb-gutter-lg">Par enfant</h3>
      <div class="space-y-gutter-sm">
        <div
          v-for="child in childStats"
          :key="child.id"
          class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
        >
          <div class="flex items-center gap-gutter-md">
            <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">child_care</span>
            <span class="font-body text-body-md text-on-surface">{{ child.name }}</span>
          </div>
          <div class="text-right">
            <span class="font-mono text-mono-md text-on-surface">{{ child.totalTime }}</span>
            <span class="font-label text-label-xs text-on-surface-variant block">temps total</span>
          </div>
        </div>
      </div>
    </article>
  </default-layout>
</template>

<script setup lang="ts">
const weeklyData = [
  { day: 'Lun', value: 1.5, height: 30 },
  { day: 'Mar', value: 2.0, height: 40 },
  { day: 'Mer', value: 1.0, height: 20 },
  { day: 'Jeu', value: 1.8, height: 36 },
  { day: 'Ven', value: 2.5, height: 50 },
  { day: 'Sam', value: 3.0, height: 60 },
  { day: 'Dim', value: 0.5, height: 10 }
];

const appUsage = [
  { name: 'YouTube Kids', minutes: 90, percent: 45 },
  { name: 'Lumni', minutes: 60, percent: 30 },
  { name: 'Khan Academy', minutes: 40, percent: 20 },
  { name: 'Jeux éducatifs', minutes: 10, percent: 5 }
];

const childStats = [
  { id: 'child-1', name: 'Léo', totalTime: '2h 15min' },
  { id: 'child-2', name: 'Chloé', totalTime: '1h 27min' }
];
</script>
