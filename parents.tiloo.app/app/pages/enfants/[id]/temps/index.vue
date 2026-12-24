<template>
  <section class="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
    <!-- Limite quotidienne -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-gutter-md">
          <div class="w-10 h-10 rounded-full bg-aqua-sky text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">schedule</span>
          </div>
          <div class="flex flex-col">
            <h3 class="font-headline text-headline-sm text-on-surface">Limite quotidienne</h3>
            <span class="font-body text-body-sm text-on-surface-variant">Temps maximal autorisé par jour</span>
          </div>
        </div>
        <button
          type="button"
          class="text-label-sm font-label text-primary hover:text-primary-container transition-colors"
        >
          Modifier
        </button>
      </div>

      <div class="grid grid-cols-7 gap-gutter-sm">
        <div v-for="day in days" :key="day" class="flex flex-col gap-gutter-xs items-center">
          <span class="font-label text-label-xs text-on-surface-variant">{{ day }}</span>
          <input
            type="time"
            class="w-full min-h-[40px] px-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-mono text-mono-sm focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      <div class="p-gutter-md rounded-lg bg-surface-container-low">
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Heure du coucher</span>
          <span class="font-mono text-mono-md text-on-surface">20:00</span>
        </div>
        <div class="flex items-center justify-between gap-gutter-sm mt-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Plages autorisées</span>
          <span class="font-mono text-mono-md text-on-surface">08:00 - 20:00</span>
        </div>
      </div>
    </article>

    <!-- Temps supplémentaire -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-gutter-md">
          <div class="w-10 h-10 rounded-full bg-secondary-container/40 text-secondary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">add_circle</span>
          </div>
          <div class="flex flex-col">
            <h3 class="font-headline text-headline-sm text-on-surface">Temps supplémentaire</h3>
            <span class="font-body text-body-sm text-on-surface-variant">Accordé pour la journée en cours</span>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-lg text-on-surface">Ajouter du temps</span>
          <div class="flex gap-gutter-sm">
            <button
              v-for="minutes in [15, 30, 60]"
              :key="minutes"
              type="button"
              class="px-gutter-md py-gutter-sm rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-sm hover:bg-surface-container-low transition-colors"
            >
              +{{ minutes }} min
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-gutter-xs">
          <label for="custom-minutes" class="font-label text-label-sm text-on-surface">Valeur libre (minutes)</label>
          <input
            id="custom-minutes"
            type="number"
            min="1"
            class="w-full min-h-[44px] px-gutter-lg rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-mono text-mono-md text-center focus:outline-none focus:ring-0"
          />
        </div>

        <button
          type="button"
          class="w-full min-h-[44px] px-gutter-lg rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors"
        >
          Accorder le temps
        </button>
      </div>

      <div class="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant/40">
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Temps déjà accordé aujourd&#39;hui</span>
          <span class="font-mono text-mono-md text-on-surface">30 min</span>
        </div>
        <div class="flex items-center justify-between gap-gutter-sm mt-gutter-sm">
          <span class="font-label text-label-sm text-on-surface-variant">Expire à</span>
          <span class="font-mono text-mono-md text-on-surface">minuit</span>
        </div>
      </div>
    </article>

    <!-- Verrouillage / réactivation -->
    <article class="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-gutter-md">
          <div class="w-10 h-10 rounded-full bg-tertiary-container/20 text-tertiary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">lock</span>
          </div>
          <div class="flex flex-col">
            <h3 class="font-headline text-headline-sm text-on-surface">Verrouillage d&#39;urgence</h3>
            <span class="font-body text-body-sm text-on-surface-variant">Bloque immédiatement tous les appareils</span>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-gutter-md">
        <button
          type="button"
          class="w-full min-h-[44px] px-gutter-lg rounded-full bg-error-container text-on-error-container border border-error font-label text-label-lg hover:bg-error-container transition-colors"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">lock</span>
          <span>Verrouiller tous les appareils</span>
        </button>
        <button
          type="button"
          class="w-full min-h-[44px] px-gutter-lg rounded-full bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">lock_open</span>
          <span>Réactiver tous les appareils</span>
        </button>
      </div>

      <div class="p-gutter-md rounded-lg bg-error-container/10 border border-error/20">
        <span class="material-symbols-outlined text-[18px] text-error" aria-hidden="true">info</span>
        <span class="font-body text-body-sm text-on-error-container ml-gutter-sm">
          Le verrouillage prend effet dès la prochaine synchronisation de l&#39;appareil.
        </span>
      </div>
    </article>
  </section>
</template>
