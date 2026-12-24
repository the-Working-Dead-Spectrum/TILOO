<template>
  <section>
    <!-- Filtres -->
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md mb-gutter-lg">
      <div>
        <h3 class="font-headline text-headline-md text-on-surface">Rapports d&#39;activité</h3>
        <p class="font-body text-body-md text-on-surface-variant">
          Consultez l&#39;historique d&#39;utilisation et les statistiques de cet enfant.
        </p>
      </div>
      <div class="flex items-center gap-gutter-sm">
        <select class="min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md focus:outline-none focus:ring-0">
          <option>Derniers 7 jours</option>
          <option>Derniers 30 jours</option>
          <option>Ce mois</option>
        </select>
      </div>
    </header>

    <!-- Indicateurs clés -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg mb-gutter-lg">
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Temps total aujourd&#39;hui</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">1h 24min</span>
      </article>
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Jours actifs cette semaine</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">5 / 7</span>
      </article>
      <article class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <span class="font-label text-label-sm text-on-surface-variant">Demandes envoyées</span>
        <span class="font-headline text-headline-md text-on-surface mt-gutter-xs block">2</span>
      </article>
    </div>

    <!-- Graphique temps par application -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm mb-gutter-lg">
      <h3 class="font-headline text-headline-sm text-on-surface mb-gutter-lg">Temps par application</h3>
      <div class="flex flex-col gap-gutter-sm h-64">
        <div
          v-for="app in appUsage"
          :key="app.name"
          class="flex items-center gap-gutter-sm"
        >
          <span class="w-20 font-mono text-mono-sm text-on-surface-variant truncate">{{ app.name }}</span>
          <div class="flex-1 bg-surface-container-low rounded-full h-4 overflow-hidden relative">
            <div
              class="bg-primary h-full rounded-full transition-all duration-500"
              :style="{ width: app.percent + '%' }"
            ></div>
          </div>
          <span class="w-16 font-mono text-mono-sm text-on-surface text-right">{{ app.minutes }} min</span>
        </div>
      </div>
    </article>

    <!-- Historique des sessions -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
      <h3 class="font-headline text-headline-sm text-on-surface mb-gutter-lg">Historique des sessions</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-outline-variant/40">
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm">Date</th>
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm">Application</th>
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm text-right">Durée</th>
              <th class="font-label text-label-sm text-on-surface-variant pb-gutter-sm">Appareil</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/40">
            <tr
              v-for="session in sessions"
              :key="session.id"
              class="py-gutter-sm"
            >
              <td class="font-body text-body-sm text-on-surface">{{ session.date }}</td>
              <td class="font-body text-body-sm text-on-surface">{{ session.app }}</td>
              <td class="font-mono text-mono-sm text-on-surface text-right">{{ session.duration }}</td>
              <td class="font-body text-body-sm text-on-surface">{{ session.device }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
const appUsage = [
  { name: 'YouTube Kids', minutes: 45, percent: 45 },
  { name: 'Lumni', minutes: 30, percent: 30 },
  { name: 'Khan Academy', minutes: 20, percent: 20 },
  { name: 'Jeux éducatifs', minutes: 9, percent: 9 },
  { name: 'Autres', minutes: 0, percent: 0 }
];

const sessions = [
  { id: 1, date: 'Aujourd&#39;hui 14:30', app: 'YouTube Kids', duration: '25 min', device: 'Tablette famille' },
  { id: 2, date: 'Aujourd&#39;hui 10:15', app: 'Lumni', duration: '20 min', device: 'Tablette famille' },
  { id: 3, date: 'Hier 16:45', app: 'Khan Academy', duration: '30 min', device: 'Smartphone enfant' },
  { id: 4, date: 'Hier 09:20', app: 'YouTube Kids', duration: '20 min', device: 'Tablette famille' }
];
</script>
