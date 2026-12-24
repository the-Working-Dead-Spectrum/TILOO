<template>
  <section>
    <!-- En-tête -->
    <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md mb-gutter-lg">
      <div>
        <h3 class="font-headline text-headline-md text-on-surface">Sites autorisés</h3>
        <p class="font-body text-body-md text-on-surface-variant">
          Gérez la liste des sites web accessibles dans le navigateur TILOO.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors"
      >
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
        <span>Ajouter un site</span>
      </button>
    </header>

    <!-- Information importante -->
    <div class="p-gutter-md rounded-lg bg-warning-container/10 border border-warning/20 mb-gutter-lg">
      <span class="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">info</span>
      <span class="font-body text-body-sm text-on-warning-container ml-gutter-sm">
        Le filtrage ne concerne que le navigateur TILOO. Les autres navigateurs ne sont pas filtrés.
      </span>
    </div>

    <!-- Liste des sites -->
    <div v-if="sites.length > 0" class="space-y-gutter-sm">
      <div
        v-for="site in sites"
        :key="site.id"
        class="flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
      >
        <div class="flex items-center gap-gutter-md flex-1">
          <div class="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[18px] text-on-surface" aria-hidden="true">language</span>
          </div>
          <div class="flex flex-col">
            <span class="font-body text-body-md text-on-surface truncate">{{ site.url }}</span>
            <span class="font-label text-label-xs text-on-surface-variant">{{ site.category }}</span>
          </div>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <span
            class="px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-label text-label-xs"
          >
            Autorisé
          </span>
          <button
            type="button"
            class="text-label-sm font-label text-error hover:text-error-container transition-colors"
          >
            Retirer
          </button>
        </div>
      </div>
    </div>

    <!-- État vide -->
    <div v-else class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl text-center">
      <span class="material-symbols-outlined text-[48px] text-surface-variant mb-gutter-md block" aria-hidden="true">public</span>
      <h3 class="font-headline text-headline-md text-on-surface mb-gutter-sm">Aucun site autorisé</h3>
      <p class="font-body text-body-md text-on-surface-variant">
        Aucun site n&#39;est encore dans la liste autorisée. Ajoutez les sites éducatifs adaptés à l&#39;âge de l&#39;enfant.
      </p>
    </div>

    <!-- Sites suggérés -->
    <article class="mt-gutter-lg bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm">
      <h3 class="font-headline text-headline-sm text-on-surface mb-gutter-lg">Sites suggérés par tranche d&#39;âge</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <div
          v-for="suggested in suggestedSites"
          :key="suggested.url"
          class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40"
        >
          <div class="flex items-center gap-gutter-sm mb-gutter-sm">
            <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">school</span>
            <span class="font-body text-body-sm text-on-surface">{{ suggested.name }}</span>
          </div>
          <span class="font-mono text-mono-sm text-on-surface-variant truncate">{{ suggested.url }}</span>
          <button
            type="button"
            class="mt-gutter-sm w-full min-h-[40px] px-gutter-md rounded-full border border-outline-variant bg-surface-container-low text-primary font-label text-label-xs hover:bg-surface-container-low transition-colors"
          >
            Ajouter
          </button>
        </div>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
const sites = [
  { id: 'site-1', url: 'fr.vikidia.org', category: 'Encyclopédie' },
  { id: 'site-2', url: 'www.lumni.fr', category: 'Éducation' },
  { id: 'site-3', url: 'fr.khanacademy.org', category: 'Apprentissage' }
];

const suggestedSites = [
  { name: 'Vikidia', url: 'fr.vikidia.org' },
  { name: 'Lumni', url: 'www.lumni.fr' },
  { name: 'Khan Academy', url: 'fr.khanacademy.org' }
];
</script>
