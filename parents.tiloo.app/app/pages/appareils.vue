<template>
  <div class="page devices">
    <div class="page-head">
      <h1>Appareils</h1>
      <p>Associez les appareils de vos enfants et choisissez qui les utilise.</p>
    </div>

    <div class="pairing">
      <div class="intro">
        <h2>Associer un appareil</h2>
        <ol>
          <li>Générez un code ici.</li>
          <li>Saisissez-le sur l’appareil de l’enfant.</li>
          <li>Actualisez, puis choisissez qui l’utilise.</li>
        </ol>
      </div>

      <div class="code-zone">
        <div class="cells" :class="{ empty: !active }" role="status"
          :aria-label="active ? `Code : ${chars.join(' ')}` : 'Aucun code actif'">
          <span v-for="(char, i) in chars" :key="i" aria-hidden="true">{{ char }}</span>
        </div>
        <p class="hint">
          <template v-if="active">Expire dans <b>{{ countdown }}</b>, utilisable une seule fois.</template>
          <template v-else-if="pairing">Ce code a expiré. Générez-en un nouveau.</template>
          <template v-else>Le code reste valable 10 minutes.</template>
        </p>
        <div class="actions">
          <button type="button" class="pair-btn main" :disabled="busy" @click="generate">
            {{ pairing ? 'Nouveau code' : 'Générer un code' }}
          </button>
          <button v-if="active" type="button" class="pair-btn" @click="copy">{{ copied ? 'Code copié' : 'Copier le code'
            }}</button>
          <button v-if="pairing" type="button" class="pair-btn" :disabled="busy" @click="refresh">Actualiser</button>
        </div>
      </div>
    </div>

    <DataState :pending="pending" :error="error" @retry="refresh" />

    <template v-if="data">
      <h2 class="list-title">Vos appareils ({{ data.devices.length }})</h2>

      <div v-if="!data.devices.length" class="empty-state">
        <span class="material-symbols-outlined" aria-hidden="true">devices</span>
        <p><b>Aucun appareil associé</b><br />Générez un code pour ajouter le premier.</p>
      </div>

      <div v-else class="list">
        <div v-for="d in data.devices" :key="d.id" class="device">
          <div class="device-head">
            <span class="device-icon material-symbols-outlined" aria-hidden="true">tablet_android</span>
            <div class="device-name">
              <h3>{{ d.name }}</h3>
              <small>Dernière synchronisation : {{ formatDateTime(d.lastSyncAt) }}</small>
            </div>
            <span class="pill" :class="{ off: !d.online }">{{ d.online ? 'En ligne' : 'Hors ligne' }}</span>
          </div>

          <fieldset>
            <legend>Qui utilise cet appareil ?</legend>
            <p v-if="!data.children.length" class="muted">
              <NuxtLink to="/enfants/creer">Créez un profil enfant</NuxtLink> pour l’associer.
            </p>
            <div class="chips">
              <label v-for="c in data.children" :key="c.id" class="chip">
                <input type="checkbox" :checked="d.childIds.includes(c.id)" :disabled="busy"
                  @change="toggle(d.id, c.id, $event)" />
                <span class="material-symbols-outlined" aria-hidden="true">{{ d.childIds.includes(c.id) ? 'check' :
                  'add' }}</span>
                {{ c.pseudonym }}
              </label>
            </div>
          </fieldset>

          <button type="button" class="remove" :disabled="busy" @click="remove(d.id, d.name)">Retirer
            l’appareil</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { parentApi } from '~/utils/api';
import { formatDateTime } from '~/utils/format';

const { data, pending, busy, error, refresh, run } = useResource(parentApi.dashboard);
const pairing = ref<{ code: string; expiresAt: string } | null>(null);
const copied = ref(false);
const now = ref(Date.now());
const timer = setInterval(() => { now.value = Date.now(); }, 1000);
onUnmounted(() => clearInterval(timer));

const remaining = computed(() =>
  pairing.value ? Math.max(0, Math.ceil((Date.parse(pairing.value.expiresAt) - now.value) / 1000)) : 0);
const active = computed(() => remaining.value > 0);
const chars = computed(() => (active.value ? pairing.value!.code : '······').split(''));
const countdown = computed(() =>
  `${Math.floor(remaining.value / 60)}:${String(remaining.value % 60).padStart(2, '0')}`);

const generate = () => run(async () => {
  pairing.value = await parentApi.createPairingCode();
  now.value = Date.now();
  copied.value = false;
});

async function copy() {
  try {
    await navigator.clipboard.writeText(pairing.value!.code);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}

const toggle = (deviceId: string, childId: string, event: Event) => {
  const checked = (event.target as HTMLInputElement).checked;
  return run(() => checked
    ? parentApi.linkDeviceChild(deviceId, childId)
    : parentApi.unlinkDeviceChild(deviceId, childId));
};

function remove(id: string, name: string) {
  if (window.confirm(`Retirer l’appareil « ${name} » ?`)) run(() => parentApi.removeDevice(id));
}
</script>

<style scoped>
.devices {
  gap: 20px;
}

.devices .page-head {
  margin-bottom: 0;
}

h2 {
  font-size: 1.15rem;
  font-weight: 800;
}

.pairing {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 32px;
  padding: clamp(20px, 4vw, 36px);
  border-radius: 18px;
  background: var(--parent-brand);
  color: #fff;
}

.intro ol {
  list-style: decimal;
  padding-left: 20px;
  margin-top: 14px;
  line-height: 2;
  color: #d6ecee;
}

.code-zone {
  display: grid;
  gap: 14px;
  justify-items: start;
  min-width: 0;
}

.cells {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 52px));
  gap: 8px;
  width: 100%;
}

.cells span {
  display: grid;
  place-items: center;
  height: 64px;
  border-radius: 10px;
  background: #fff;
  color: var(--parent-brand);
  font: 800 2rem Nunito, sans-serif;
}

.cells.empty span {
  background: rgb(255 255 255 / 10%);
  color: #b8eef5;
}

.hint {
  font-size: .85rem;
  color: #d6ecee;
}

.hint b {
  font-variant-numeric: tabular-nums;
  color: #fff;
}

.pair-btn {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid rgb(255 255 255 / 40%);
  border-radius: 8px;
  color: #fff;
}

.pair-btn.main {
  background: #b8eef5;
  border-color: #b8eef5;
  color: #05333c;
}

button:disabled {
  opacity: .6;
}

.list-title {
  margin-top: 8px;
}

.list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
  gap: 16px;
}

.device {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px;
  background: var(--parent-surface);
  border: 1px solid var(--parent-border);
  border-radius: 14px;
}

.device-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.device-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--parent-brand-soft);
  color: var(--parent-brand);
}

.device-name {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.device-name h3 {
  font-weight: 700;
}

small,
legend {
  color: var(--parent-muted);
  font-size: .8rem;
}

legend {
  margin-bottom: 8px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--parent-border);
  border-radius: 99px;
  font-size: .85rem;
  font-weight: 600;
  cursor: pointer;
}

.chip input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.chip span {
  font-size: 18px;
}

.chip:has(input:checked) {
  background: var(--parent-brand);
  border-color: var(--parent-brand);
  color: #fff;
}

.chip:has(input:focus-visible) {
  outline: 3px solid rgb(7 88 101 / 35%);
  outline-offset: 2px;
}

.chip:has(input:disabled) {
  opacity: .6;
}

.remove {
  align-self: flex-end;
  margin-top: auto;
  min-height: 36px;
  color: #ba1a1a;
  font-size: .8rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 40px 20px;
  text-align: center;
  border: 2px dashed var(--parent-border);
  border-radius: 14px;
  color: var(--parent-muted);
}

.empty-state .material-symbols-outlined {
  font-size: 40px;
  color: var(--parent-brand);
}
</style>