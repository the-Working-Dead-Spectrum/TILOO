<template>
  <div class="dash">
    <div class="head">
      <div>
        <h1>Tableau de bord</h1>
        <p>Ce qu’il faut traiter et où en est chaque enfant.</p>
      </div>
      <a href="/enfants/creer" class="btn solid">Ajouter un enfant</a>
    </div>

    <div class="kpis">
      <a v-for="k in kpis" :key="k.label" :href="k.to" class="card kpi">
        <span class="ico" :class="k.tone"><span class="material-symbols-outlined" aria-hidden="true">{{ k.icon }}</span></span>
        <span><small>{{ k.label }}</small><strong>{{ k.value }}</strong><em :class="k.tone">{{ k.note }}</em></span>
      </a>
    </div>

    <div class="grid">
      <div class="card">
        <div class="title"><h2>Temps d’écran sur 7 jours</h2><a href="/rapports">Voir les rapports</a></div>
        <div class="chart">
          <div v-for="d in week" :key="d.day" class="col">
            <b>{{ d.value.toLocaleString('fr-FR') }} h</b>
            <div class="track"><i :style="{ height: (d.value / 3) * 100 + '%' }"></i></div>
            <small>{{ d.day }}</small>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="title"><h2>À traiter</h2><a href="/demandes">Toutes les demandes</a></div>
        <div v-for="r in requests" :key="r.text" class="row">
          <span><b>{{ r.child }}</b><small>{{ r.text }}</small></span>
          <a href="/demandes" class="btn">Examiner</a>
        </div>
      </div>

      <div class="card">
        <div class="title"><h2>Enfants</h2><a href="/enfants">Gérer</a></div>
        <div v-for="c in children" :key="c.id" class="child">
          <div class="row">
            <span><b>{{ c.name }}</b><small>{{ c.age }} ans, {{ c.used }} min sur {{ c.limit }}</small></span>
            <a :href="`/enfants/${c.id}/temps`" class="btn">Gérer le temps</a>
          </div>
          <div class="bar" role="progressbar" :aria-label="`Temps utilisé par ${c.name}`" :aria-valuenow="c.used" aria-valuemin="0" :aria-valuemax="c.limit">
            <i :style="{ width: (c.used / c.limit) * 100 + '%' }"></i>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="title"><h2>Appareils</h2><a href="/appareils">Voir</a></div>
        <div v-for="d in devices" :key="d.name" class="row">
          <span><b>{{ d.name }}</b><small>{{ d.note }}</small></span>
          <span class="pill" :class="{ off: !d.online }">{{ d.online ? 'En ligne' : 'Hors ligne' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Données simulées, à remplacer par les appels API
const children = [
  { id: 'child-1', name: 'Léo', age: '6-9', used: 84, limit: 120 },
  { id: 'child-2', name: 'Chloé', age: '3-5', used: 45, limit: 60 },
];
const requests = [
  { child: 'Léo', text: '30 minutes de plus pour ses devoirs' },
  { child: 'Chloé', text: 'Accès à une application éducative' },
];
const devices = [
  { name: 'Tablette famille', note: 'Synchronisée il y a 15 min', online: true },
  { name: 'Smartphone enfant', note: 'Hors ligne depuis plus de 48 h', online: false },
];
const week = [['Lun', 1.5], ['Mar', 2], ['Mer', 1], ['Jeu', 1.8], ['Ven', 2.5], ['Sam', 3], ['Dim', 0.5]]
  .map(([day, value]) => ({ day: day as string, value: value as number }));
const kpis = [
  { label: 'Temps aujourd’hui', value: '2 h 09', note: 'Sur 3 h autorisées', icon: 'schedule', to: '/rapports', tone: '' },
  { label: 'Demandes en attente', value: '2', note: 'Votre décision est attendue', icon: 'assignment', to: '/demandes', tone: 'warn' },
  { label: 'Enfants actifs', value: '2', note: 'Profils à jour', icon: 'family_restroom', to: '/enfants', tone: '' },
  { label: 'Appareils en ligne', value: '1 / 2', note: '1 appareil à vérifier', icon: 'devices', to: '/appareils', tone: 'bad' },
];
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
