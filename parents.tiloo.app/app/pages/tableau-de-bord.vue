<template>
  <div class="dash">
    <div class="head">
      <div>
        <h1>Tableau de bord</h1>
        <p>Ce qu’il faut traiter et où en est chaque enfant.</p>
      </div>
      <NuxtLink to="/enfants/creer" class="btn solid">Ajouter un enfant</NuxtLink>
    </div>

    <DataState :pending="pending" :error="error" @retry="refresh" />

    <template v-if="data">
    <div class="kpis">
      <NuxtLink v-for="k in kpis" :key="k.label" :to="k.to" class="card kpi">
        <span class="ico" :class="k.tone"><span class="material-symbols-outlined" aria-hidden="true">{{ k.icon }}</span></span>
        <span><small>{{ k.label }}</small><strong>{{ k.value }}</strong><em :class="k.tone">{{ k.note }}</em></span>
      </NuxtLink>
    </div>

    <div class="grid">
      <div class="card">
        <div class="title"><h2>Temps d’écran sur 7 jours</h2><NuxtLink to="/rapports">Voir les rapports</NuxtLink></div>
        <div class="chart">
          <div v-for="d in week" :key="d.day" class="col">
            <b>{{ formatMinutes(d.value) }}</b>
            <div class="track"><i :style="{ height: (d.value / weekMax) * 100 + '%' }"></i></div>
            <small>{{ d.day }}</small>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="title"><h2>À traiter</h2><NuxtLink to="/demandes">Toutes les demandes</NuxtLink></div>
        <p v-if="!data.requests.length">Aucune demande en attente.</p>
        <div v-for="r in data.requests.slice(0, 5)" :key="r.id" class="row">
          <span><b>{{ r.childName }}</b><small>{{ describeRequest(r) }}</small></span>
          <NuxtLink to="/demandes" class="btn">Examiner</NuxtLink>
        </div>
      </div>

      <div class="card">
        <div class="title"><h2>Enfants</h2><NuxtLink to="/enfants">Gérer</NuxtLink></div>
        <p v-if="!data.children.length">Aucun profil enfant pour le moment.</p>
        <div v-for="c in data.children" :key="c.id" class="child">
          <div class="row">
            <span><b>{{ c.pseudonym }}</b><small>{{ c.ageBand }} ans, {{ formatMinutes(c.todayUsedMinutes) }} sur {{ formatMinutes(c.dailyLimitMinutes) }}</small></span>
            <NuxtLink :to="`/enfants/${c.id}/temps`" class="btn">Gérer le temps</NuxtLink>
          </div>
          <div class="bar" role="progressbar" :aria-label="`Temps utilisé par ${c.pseudonym}`" :aria-valuenow="c.todayUsedMinutes" aria-valuemin="0" :aria-valuemax="c.dailyLimitMinutes">
            <i :style="{ width: Math.min(100, (c.todayUsedMinutes / c.dailyLimitMinutes) * 100) + '%' }"></i>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="title"><h2>Appareils</h2><NuxtLink to="/appareils">Associer ou gérer</NuxtLink></div>
        <p v-if="!data.devices.length">Aucun appareil associé.</p>
        <div v-for="d in data.devices" :key="d.id" class="row">
          <span><b>{{ d.name }}</b><small>Dernière synchronisation : {{ formatDateTime(d.lastSyncAt) }}</small></span>
          <span class="pill" :class="{ off: !d.online }">{{ d.online ? 'En ligne' : 'Hors ligne' }}</span>
        </div>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parentApi } from '~/utils/api';
import { describeRequest, formatDateTime, formatDay, formatMinutes } from '~/utils/format';

const { data, pending, error, refresh } = useResource(parentApi.dashboard);

const week = computed(() => (data.value?.week ?? []).map((d) => ({ day: formatDay(d.date), value: d.minutes })));
const weekMax = computed(() => Math.max(60, ...week.value.map((d) => d.value)));

const kpis = computed(() => {
  if (!data.value) return [];
  const { kpis: k, children } = data.value;
  const allowed = children.filter((c) => c.isActive).reduce((sum, c) => sum + c.dailyLimitMinutes, 0);
  const offline = k.totalDevices - k.onlineDevices;
  return [
    { label: 'Temps aujourd’hui', value: formatMinutes(k.todayUsedMinutes), note: `Sur ${formatMinutes(allowed)} autorisées`, icon: 'schedule', to: '/rapports', tone: '' },
    { label: 'Demandes en attente', value: k.pendingRequests, note: k.pendingRequests ? 'Votre décision est attendue' : 'Rien à traiter', icon: 'assignment', to: '/demandes', tone: k.pendingRequests ? 'warn' : '' },
    { label: 'Enfants actifs', value: k.activeChildren, note: `${children.length} profil(s)`, icon: 'family_restroom', to: '/enfants', tone: '' },
    { label: 'Appareils en ligne', value: `${k.onlineDevices} / ${k.totalDevices}`, note: offline ? `${offline} à vérifier` : 'Tout est à jour', icon: 'devices', to: '/appareils', tone: offline ? 'bad' : '' },
  ];
});
</script>

<style scoped>
.dash { display: grid; gap: 20px; color: var(--parent-ink); }
.head, .title, .row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.head { flex-wrap: wrap; }
h1 { font: 800 1.75rem/1.2 Nunito, sans-serif; }
h2 { font: 700 1.05rem Nunito, sans-serif; }
p, small { color: var(--parent-muted); font-size: .8rem; display: block; }
.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; }
.card { background: var(--parent-surface); border: 1px solid var(--parent-border); border-radius: 14px; box-shadow: var(--parent-shadow); padding: 20px; min-width: 0; }
.kpi { display: flex; gap: 14px; }
.kpi strong { display: block; font: 800 1.75rem Nunito, sans-serif; }
.kpi em { font-style: normal; font-size: .75rem; color: var(--parent-muted); }
.ico { width: 44px; height: 44px; border-radius: 10px; display: grid; place-items: center; flex: none; background: var(--parent-brand-soft); color: var(--parent-brand); }
.ico.warn { background: #fff1e0; color: #b35c00; }
.ico.bad { background: #fdeaea; color: #ba1a1a; }
em.warn { color: #b35c00; } em.bad { color: #ba1a1a; }
.grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 16px; }
.title { margin-bottom: 12px; }
.title a { color: var(--parent-brand); font-size: .8rem; font-weight: 600; }
.chart { display: flex; gap: 10px; height: 220px; }
.col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.col b { font-size: .75rem; white-space: nowrap; }
.track { flex: 1; width: 100%; max-width: 36px; display: flex; align-items: flex-end; background: var(--parent-brand-soft); border-radius: 6px; }
.track i { width: 100%; background: var(--parent-brand); border-radius: 6px; }
.row { padding: 12px 0; }
.row b { font-size: .9rem; }
.row + .row, .child + .child { border-top: 1px solid var(--parent-border); }
.child { padding-bottom: 14px; }
.bar { height: 8px; background: var(--parent-brand-soft); border-radius: 8px; overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--parent-brand); }
.btn { border: 1px solid var(--parent-border); border-radius: 8px; padding: 8px 12px; font-size: .8rem; font-weight: 600; white-space: nowrap; }
.btn.solid { background: var(--parent-brand); color: #fff; }
.pill { font-size: .75rem; font-weight: 600; padding: 4px 10px; border-radius: 99px; background: #e3f3ec; color: #1e7d5b; white-space: nowrap; }
.pill.off { background: #fdeaea; color: #ba1a1a; }
@media (max-width: 1100px) { .grid { grid-template-columns: minmax(0, 1fr); } }
</style>
