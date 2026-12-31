// Usage, à la racine de parents.tiloo.app : node redesign.mjs [--dry-run | --restore]
import fs from 'node:fs';
import path from 'node:path';

const PAGES = {
 "app/pages/tableau-de-bord.vue": "<template>\n  <div class=\"dash\">\n    <div class=\"head\">\n      <div>\n        <h1>Tableau de bord</h1>\n        <p>Ce qu’il faut traiter et où en est chaque enfant.</p>\n      </div>\n      <a href=\"/enfants/creer\" class=\"btn solid\">Ajouter un enfant</a>\n    </div>\n\n    <div class=\"kpis\">\n      <a v-for=\"k in kpis\" :key=\"k.label\" :href=\"k.to\" class=\"card kpi\">\n        <span class=\"ico\" :class=\"k.tone\"><span class=\"material-symbols-outlined\" aria-hidden=\"true\">{{ k.icon }}</span></span>\n        <span><small>{{ k.label }}</small><strong>{{ k.value }}</strong><em :class=\"k.tone\">{{ k.note }}</em></span>\n      </a>\n    </div>\n\n    <div class=\"grid\">\n      <div class=\"card\">\n        <div class=\"title\"><h2>Temps d’écran sur 7 jours</h2><a href=\"/rapports\">Voir les rapports</a></div>\n        <div class=\"chart\">\n          <div v-for=\"d in week\" :key=\"d.day\" class=\"col\">\n            <b>{{ d.value.toLocaleString('fr-FR') }} h</b>\n            <div class=\"track\"><i :style=\"{ height: (d.value / 3) * 100 + '%' }\"></i></div>\n            <small>{{ d.day }}</small>\n          </div>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <div class=\"title\"><h2>À traiter</h2><a href=\"/demandes\">Toutes les demandes</a></div>\n        <div v-for=\"r in requests\" :key=\"r.text\" class=\"row\">\n          <span><b>{{ r.child }}</b><small>{{ r.text }}</small></span>\n          <a href=\"/demandes\" class=\"btn\">Examiner</a>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <div class=\"title\"><h2>Enfants</h2><a href=\"/enfants\">Gérer</a></div>\n        <div v-for=\"c in children\" :key=\"c.id\" class=\"child\">\n          <div class=\"row\">\n            <span><b>{{ c.name }}</b><small>{{ c.age }} ans, {{ c.used }} min sur {{ c.limit }}</small></span>\n            <a :href=\"`/enfants/${c.id}/temps`\" class=\"btn\">Gérer le temps</a>\n          </div>\n          <div class=\"bar\" role=\"progressbar\" :aria-label=\"`Temps utilisé par ${c.name}`\" :aria-valuenow=\"c.used\" aria-valuemin=\"0\" :aria-valuemax=\"c.limit\">\n            <i :style=\"{ width: (c.used / c.limit) * 100 + '%' }\"></i>\n          </div>\n        </div>\n      </div>\n\n      <div class=\"card\">\n        <div class=\"title\"><h2>Appareils</h2><a href=\"/appareils\">Voir</a></div>\n        <div v-for=\"d in devices\" :key=\"d.name\" class=\"row\">\n          <span><b>{{ d.name }}</b><small>{{ d.note }}</small></span>\n          <span class=\"pill\" :class=\"{ off: !d.online }\">{{ d.online ? 'En ligne' : 'Hors ligne' }}</span>\n        </div>\n      </div>\n    </div>\n  </div>\n</template>\n\n<script setup lang=\"ts\">\n// Données simulées, à remplacer par les appels API\nconst children = [\n  { id: 'child-1', name: 'Léo', age: '6-9', used: 84, limit: 120 },\n  { id: 'child-2', name: 'Chloé', age: '3-5', used: 45, limit: 60 },\n];\nconst requests = [\n  { child: 'Léo', text: '30 minutes de plus pour ses devoirs' },\n  { child: 'Chloé', text: 'Accès à une application éducative' },\n];\nconst devices = [\n  { name: 'Tablette famille', note: 'Synchronisée il y a 15 min', online: true },\n  { name: 'Smartphone enfant', note: 'Hors ligne depuis plus de 48 h', online: false },\n];\nconst week = [['Lun', 1.5], ['Mar', 2], ['Mer', 1], ['Jeu', 1.8], ['Ven', 2.5], ['Sam', 3], ['Dim', 0.5]]\n  .map(([day, value]) => ({ day: day as string, value: value as number }));\nconst kpis = [\n  { label: 'Temps aujourd’hui', value: '2 h 09', note: 'Sur 3 h autorisées', icon: 'schedule', to: '/rapports', tone: '' },\n  { label: 'Demandes en attente', value: '2', note: 'Votre décision est attendue', icon: 'assignment', to: '/demandes', tone: 'warn' },\n  { label: 'Enfants actifs', value: '2', note: 'Profils à jour', icon: 'family_restroom', to: '/enfants', tone: '' },\n  { label: 'Appareils en ligne', value: '1 / 2', note: '1 appareil à vérifier', icon: 'devices', to: '/appareils', tone: 'bad' },\n];\n</script>\n\n<style scoped>\n.dash { display: grid; gap: 20px; color: var(--parent-ink); }\n.head, .title, .row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }\n.head { flex-wrap: wrap; }\nh1 { font: 800 1.75rem/1.2 Nunito, sans-serif; }\nh2 { font: 700 1.05rem Nunito, sans-serif; }\np, small { color: var(--parent-muted); font-size: .8rem; display: block; }\n.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; }\n.card { background: var(--parent-surface); border: 1px solid var(--parent-border); border-radius: 14px; box-shadow: var(--parent-shadow); padding: 20px; min-width: 0; }\n.kpi { display: flex; gap: 14px; }\n.kpi strong { display: block; font: 800 1.75rem Nunito, sans-serif; }\n.kpi em { font-style: normal; font-size: .75rem; color: var(--parent-muted); }\n.ico { width: 44px; height: 44px; border-radius: 10px; display: grid; place-items: center; flex: none; background: var(--parent-brand-soft); color: var(--parent-brand); }\n.ico.warn { background: #fff1e0; color: #b35c00; }\n.ico.bad { background: #fdeaea; color: #ba1a1a; }\nem.warn { color: #b35c00; } em.bad { color: #ba1a1a; }\n.grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 16px; }\n.title { margin-bottom: 12px; }\n.title a { color: var(--parent-brand); font-size: .8rem; font-weight: 600; }\n.chart { display: flex; gap: 10px; height: 220px; }\n.col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }\n.col b { font-size: .75rem; white-space: nowrap; }\n.track { flex: 1; width: 100%; max-width: 36px; display: flex; align-items: flex-end; background: var(--parent-brand-soft); border-radius: 6px; }\n.track i { width: 100%; background: var(--parent-brand); border-radius: 6px; }\n.row { padding: 12px 0; }\n.row b { font-size: .9rem; }\n.row + .row, .child + .child { border-top: 1px solid var(--parent-border); }\n.child { padding-bottom: 14px; }\n.bar { height: 8px; background: var(--parent-brand-soft); border-radius: 8px; overflow: hidden; }\n.bar i { display: block; height: 100%; background: var(--parent-brand); }\n.btn { border: 1px solid var(--parent-border); border-radius: 8px; padding: 8px 12px; font-size: .8rem; font-weight: 600; white-space: nowrap; }\n.btn.solid { background: var(--parent-brand); color: #fff; }\n.pill { font-size: .75rem; font-weight: 600; padding: 4px 10px; border-radius: 99px; background: #e3f3ec; color: #1e7d5b; white-space: nowrap; }\n.pill.off { background: #fdeaea; color: #ba1a1a; }\n@media (max-width: 1100px) { .grid { grid-template-columns: minmax(0, 1fr); } }\n</style>\n",
 "app/pages/index.vue": "<template>\n  <div class=\"auth-page login\">\n    <div class=\"brand\">\n      <div class=\"logo\"><span class=\"material-symbols-outlined\" aria-hidden=\"true\">family_restroom</span> TILOO Parent</div>\n      <div>\n        <h1>Le temps d’écran de vos enfants, au même endroit.</h1>\n        <ul>\n          <li v-for=\"f in features\" :key=\"f.text\">\n            <span class=\"material-symbols-outlined\" aria-hidden=\"true\">{{ f.icon }}</span>{{ f.text }}\n          </li>\n        </ul>\n      </div>\n      <p>Centre de pilotage familial</p>\n    </div>\n\n    <main>\n      <div class=\"box\">\n        <div class=\"logo mobile\"><span class=\"material-symbols-outlined\" aria-hidden=\"true\">family_restroom</span> TILOO Parent</div>\n        <h2>Connexion</h2>\n        <p class=\"muted\">Accédez à votre espace parent.</p>\n\n        <form novalidate @submit.prevent=\"handleLogin\">\n          <label for=\"email\">E-mail</label>\n          <input id=\"email\" v-model=\"loginForm.email\" type=\"email\" autocomplete=\"email\" placeholder=\"parent@example.com\" :aria-invalid=\"!!errors.email\" />\n          <span v-if=\"errors.email\" class=\"err\">{{ errors.email }}</span>\n\n          <div class=\"line\">\n            <label for=\"password\">Mot de passe</label>\n            <a href=\"/mot-de-passe-oublie\">Mot de passe oublié ?</a>\n          </div>\n          <div class=\"pwd\">\n            <input id=\"password\" v-model=\"loginForm.password\" :type=\"passwordVisible ? 'text' : 'password'\" autocomplete=\"current-password\" :aria-invalid=\"!!errors.password\" />\n            <button type=\"button\" :aria-label=\"passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'\" @click=\"passwordVisible = !passwordVisible\">\n              <span class=\"material-symbols-outlined\" aria-hidden=\"true\">{{ passwordVisible ? 'visibility_off' : 'visibility' }}</span>\n            </button>\n          </div>\n          <span v-if=\"errors.password\" class=\"err\">{{ errors.password }}</span>\n\n          <label class=\"check\"><input v-model=\"loginForm.rememberMe\" type=\"checkbox\" /> Se souvenir de moi</label>\n\n          <button type=\"submit\" class=\"cta primary\" :disabled=\"isLoading\">{{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}</button>\n        </form>\n\n        <div v-if=\"authError\" class=\"alert\" role=\"alert\">{{ authError }}</div>\n        <button type=\"button\" class=\"cta\" :disabled=\"isLoading\" @click=\"loginWithGoogle\">Continuer avec Google</button>\n        <p class=\"muted center\">Nouveau ici ? <a href=\"/inscription\">Créez un compte</a></p>\n      </div>\n    </main>\n  </div>\n</template>\n\n<script setup lang=\"ts\">\nimport { useAuthStore } from '~/stores/auth';\nimport { ref, computed } from 'vue';\n\ndefinePageMeta({ layout: false });\n\nconst authStore = useAuthStore();\nconst features = [\n  { icon: 'schedule', text: 'Fixez des limites quotidiennes' },\n  { icon: 'assignment', text: 'Répondez aux demandes des enfants' },\n  { icon: 'devices', text: 'Suivez les appareils de la famille' },\n];\nconst loginForm = ref({ email: '', password: '', rememberMe: false });\nconst passwordVisible = ref(false);\nconst isLoading = computed(() => authStore.isLoading);\nconst authError = ref<string | null>(null);\nconst errors = ref({ email: null as string | null, password: null as string | null });\n\nfunction validateForm(): boolean {\n  const { email, password } = loginForm.value;\n  errors.value.email = !email ? 'L’e-mail est requis.'\n    : !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) ? 'Veuillez entrer une adresse e-mail valide.' : null;\n  errors.value.password = !password ? 'Le mot de passe est requis.'\n    : password.length < 10 ? 'Le mot de passe doit contenir au moins 10 caractères.' : null;\n  return !errors.value.email && !errors.value.password;\n}\n\nasync function signIn(action: () => Promise<unknown>, fallback: string) {\n  authError.value = null;\n  try {\n    await action();\n    await navigateTo('/tableau-de-bord');\n  } catch (err: any) {\n    if (err?.code === 'ACCOUNT_PENDING_VERIFICATION') {\n      await navigateTo('/verification-otp');\n      return;\n    }\n    authError.value = err?.message || fallback;\n  }\n}\n\nfunction handleLogin() {\n  if (!validateForm()) return;\n  return signIn(() => authStore.login(loginForm.value.email, loginForm.value.password), 'Une erreur est survenue lors de la connexion.');\n}\n\nfunction loginWithGoogle() {\n  return signIn(() => authStore.loginWithGoogle(), 'Une erreur est survenue lors de la connexion avec Google.');\n}\n</script>\n\n<style scoped>\n.login { min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; }\n.brand { background: var(--parent-brand); color: #fff; padding: 48px; display: flex; flex-direction: column; justify-content: space-between; gap: 32px; }\n.logo { display: flex; align-items: center; gap: 10px; font: 800 1.15rem Nunito, sans-serif; }\nh1 { font: 800 2.4rem/1.15 Nunito, sans-serif; max-width: 18ch; margin-bottom: 28px; }\nli { display: flex; gap: 12px; align-items: center; padding: 8px 0; }\nmain { display: grid; place-items: center; padding: 24px; background: #fff; }\n.box { width: 100%; max-width: 380px; }\nh2 { font: 800 1.75rem Nunito, sans-serif; }\n.muted { color: var(--parent-muted); font-size: .9rem; margin: 4px 0 20px; }\n.center { text-align: center; }\na { color: var(--parent-brand); font-weight: 600; }\nform { display: grid; gap: 8px; }\nlabel { font-size: .85rem; font-weight: 600; }\n.line { display: flex; justify-content: space-between; gap: 8px; font-size: .8rem; margin-top: 8px; }\ninput:not([type='checkbox']) { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid; }\n.pwd { position: relative; }\n.pwd input { padding-right: 48px !important; }\n.pwd button { position: absolute; right: 4px; top: 4px; width: 36px; height: 36px; color: var(--parent-muted); }\n.check { display: flex; align-items: center; gap: 8px; font-weight: 400; margin: 8px 0; }\n.cta { width: 100%; min-height: 44px; border: 1px solid var(--parent-border); font-weight: 600; }\n.cta.primary { background: var(--parent-brand); color: #fff; }\n.cta:disabled { opacity: .6; }\nform + .cta, .alert + .cta { margin-top: 12px; }\n.err { color: #ba1a1a; font-size: .8rem; }\n.alert { margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: #fdeaea; color: #ba1a1a; font-size: .85rem; }\n.mobile { display: none; color: var(--parent-brand); margin-bottom: 32px; }\n@media (max-width: 900px) { .login { grid-template-columns: 1fr; } .brand { display: none; } .mobile { display: flex; } }\n</style>\n"
};

const CSS = `
/* TILOO-REDESIGN */
.parent-app { --side: #05333c; --parent-canvas: #f3f6f7; }
.parent-app h1, .parent-app h2, .parent-app h3 { font-family: Nunito, sans-serif; letter-spacing: -0.02em; }

/* Sidebar */
.parent-app .default-layout > aside { background: var(--side) !important; border: 0; overflow-y: auto; }
.parent-app .default-layout > aside > div:first-child { padding: 16px; gap: 16px; }
.parent-app .default-layout > aside .sidebar-brand { border-color: rgb(255 255 255 / 12%); padding-inline: 4px; }
.parent-app .default-layout > aside :is(span, a) { color: #c5dadd !important; }
.parent-app .default-layout > aside .sidebar-brand span.font-title { color: #fff !important; }
.parent-app .default-layout > aside .bg-surface-container-low { background: rgb(255 255 255 / 7%) !important; }
.parent-app .default-layout > aside .bg-aqua-sky { background: #b8eef5; }
.parent-app .default-layout > aside .bg-aqua-sky span { color: var(--parent-brand) !important; }
.parent-app .default-layout > aside a:hover { background: rgb(255 255 255 / 8%) !important; }
.parent-app .default-layout > aside a.bg-primary { position: relative; background: rgb(255 255 255 / 14%) !important; }
.parent-app .default-layout > aside a.bg-primary, .parent-app .default-layout > aside a.bg-primary span { color: #fff !important; }
.parent-app .default-layout > aside nav a.bg-primary::before { background: #b8eef5; }

/* En-têtes de page */
.parent-app .page { display: flex; flex-direction: column; }
.parent-app .page-head { margin-bottom: 24px; }
.parent-app .page-head h1 { font-size: 1.75rem; font-weight: 800; }
.parent-app .page-head p { color: var(--parent-muted); font-size: .9rem; }

/* Cartes, listes, formulaires, boutons */
.parent-app .page :is(article, form, .space-y-gutter-sm > div) { border: 1px solid var(--parent-border); border-radius: 14px !important; box-shadow: var(--parent-shadow); }
.parent-app .page form { background: #fff; padding: 24px; }
.parent-app .page .space-y-gutter-sm > div { background: #fff !important; padding: 16px 20px; flex-wrap: wrap; }
.parent-app .page .grid > div.rounded-xl { border-radius: 14px; box-shadow: var(--parent-shadow); }
.parent-app .page button, .parent-app .page a.rounded-full { font-weight: 600; transition: filter .15s; }
.parent-app .page button:hover { filter: brightness(.95); }
.parent-app .page button:has(> .material-symbols-outlined) { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.parent-app .page th { padding: 10px 8px; background: #f7f9fa; }
.parent-app .page td { padding: 12px 8px; }
.parent-app .page nav a.bg-primary { color: #fff !important; }
/* Fond des écrans */
.parent-app { --parent-canvas: #eef4f5; }
.parent-app .default-layout { background: radial-gradient(circle at 100% 0, #d5eef1 0, transparent 40%), var(--parent-canvas) !important; }
.parent-app .default-layout main > section, .parent-app .page > section { background: transparent; box-shadow: none; }

/* Inscription et mot de passe oublié */
.parent-app .auth-page:not(.login):not(.otp) { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: 1fr auto; }
.parent-app .auth-page:not(.login):not(.otp) > header { grid-column: 1; grid-row: 1 / 3; flex-direction: column; align-items: flex-start; justify-content: space-between; gap: 24px; padding: 48px; background: var(--parent-brand) !important; }
.parent-app .auth-page:not(.login) > header :is(h1, span, a) { color: #fff !important; }
.parent-app .auth-page:not(.login) > header .bg-aqua-sky span { color: var(--parent-brand) !important; }
.parent-app .auth-page:not(.login):not(.otp) > header::after { content: "Accompagnez le temps d’écran de vos enfants, en famille."; color: #fff; font: 800 2rem/1.2 Nunito, sans-serif; max-width: 18ch; margin-block: auto; order: 1; }
.parent-app .auth-page:not(.login):not(.otp) > :is(main, footer) { grid-column: 2; min-width: 0; }
.parent-app div:has(> #confirmPassword) { position: relative; }
.parent-app #confirmPassword + button { top: 44px; }

/* Activation du compte */
.parent-app .auth-page.otp { padding: 16px; }
.parent-app .auth-page.otp > div { width: 100%; max-width: 460px; background: #fff; border: 1px solid var(--parent-border); border-radius: 16px; box-shadow: var(--parent-shadow); padding: clamp(20px, 5vw, 40px); }

/* Responsive */
.parent-app img, .parent-app select, .parent-app input { max-width: 100%; }
@media (max-width: 1023px) {
  .parent-app .parent-mobile-nav > div { display: flex; max-width: none; overflow-x: auto; }
  .parent-app .parent-mobile-nav a { flex: 1 0 72px; }
}
@media (max-width: 900px) {
  .parent-app .auth-page:not(.login):not(.otp) { display: flex; }
  .parent-app .auth-page:not(.login):not(.otp) > header { padding: 16px 20px; }
  .parent-app .auth-page:not(.login):not(.otp) > header::after { content: none; }
}
@media (max-width: 767px) {
  .parent-app .page .space-y-gutter-sm > div > div { flex-wrap: wrap; }
  .parent-app .page .grid-cols-7 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .parent-app .page .overflow-x-auto { overflow-x: auto; }
  .parent-app .page table { display: table; min-width: 420px; }
  .parent-app .page table thead { display: table-header-group; }
  .parent-app .page table tbody { display: table-row-group; }
  .parent-app .page table tr { display: table-row; }
  .parent-app .page table td { display: table-cell; width: auto; }
  .parent-app .page table td { padding: 8px !important; }
}
`;

const ROOT = process.cwd();
const BACKUP = path.join(ROOT, '.redesign-backup');
const dry = process.argv.includes('--dry-run');
const abs = (f) => path.join(ROOT, f);
if (!fs.existsSync(abs('app/pages'))) {
  console.error('Lancez ce script à la racine de parents.tiloo.app');
  process.exit(1);
}

const walk = (d) => fs.readdirSync(abs(d), { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);

if (process.argv.includes('--restore')) {
  if (!fs.existsSync(BACKUP)) { console.error('Aucune sauvegarde'); process.exit(1); }
  fs.cpSync(BACKUP, ROOT, { recursive: true });
  console.log('Fichiers d’origine restaurés');
  process.exit(0);
}

function save(file, next) {
  const exists = fs.existsSync(abs(file));
  if (exists && fs.readFileSync(abs(file), 'utf8') === next) return;
  console.log(`${dry ? '[simulation] ' : ''}modifié : ${file}`);
  if (dry) return;
  const copy = path.join(BACKUP, file);
  if (exists && !fs.existsSync(copy)) {
    fs.mkdirSync(path.dirname(copy), { recursive: true });
    fs.copyFileSync(abs(file), copy);
  }
  fs.mkdirSync(path.dirname(abs(file)), { recursive: true });
  fs.writeFileSync(abs(file), next);
}

// 1. Tableau de bord et connexion
for (const [file, content] of Object.entries(PAGES)) save(file, content);

// 2. Thème global (sidebar et toutes les pages)
const cssFile = 'app/assets/css/parent-admin.css';
const css = fs.readFileSync(abs(cssFile), 'utf8').split('\n/* TILOO-REDESIGN */')[0];
save(cssFile, css + CSS);

// 3. En-têtes des autres pages
for (const file of walk('app/pages').filter((f) => f.endsWith('.vue') && !PAGES[f])) {
  let code = fs.readFileSync(abs(file), 'utf8');
  code = code.replace(/<default-layout\b([^>]*)>/, (_, attrs) => {
    const get = (n) => attrs.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1];
    const dynamic = attrs.match(/\s:page-title="([^"]*)"/)?.[1];
    const title = get('page-title') ?? (dynamic ? `{{ ${dynamic} }}` : '');
    const desc = get('page-description');
    return `<div class="page">\n    <div class="page-head"><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>`;
  }).replace('</default-layout>', '</div>');

  // Fiche enfant : afficher les sous-pages et l'onglet actif
  if (file === 'app/pages/enfants/[id].vue') {
    code = code.replace('<slot />', '<NuxtPage />')
      .replace("const activeTab = ref('temps');", "const activeTab = computed(() => route.path.split('/')[3] || 'temps');");
  }
  // Pages de compte : sans sidebar, et corrections
  const name = file.slice('app/pages/'.length);
  if (['mot-de-passe-oublie.vue', 'verification-otp.vue'].includes(name) && !code.includes('definePageMeta')) {
    code = code.replace('<script setup lang="ts">', '$&\ndefinePageMeta({ layout: false });');
  }
  if (name === 'verification-otp.vue') {
    code = code.replace('<div class="min-h-screen', '<div class="auth-page otp min-h-screen')
      .replace('!otpCode.value"', '!otpCode"');
  }
  if (name === 'inscription.vue') {
    code = code.replace(/<button(\s+)@click="registerWithGoogle"/, '<button type="button"$1@click="registerWithGoogle"');
  }
  if (name === 'mot-de-passe-oublie.vue' && code.includes("password: 'dummy'")) {
    code = code.replace(/await authApi\.login\([^\n]*\);/, 'await sendPasswordResetEmail(getFirebaseAuth(), resetForm.value.email);')
      .replace("import { authApi, ApiError } from '~/utils/api';", "import { ApiError } from '~/utils/api';\nimport { sendPasswordResetEmail } from 'firebase/auth';\nimport { getFirebaseAuth } from '~/plugins/firebase.client';");
  }
  save(file, code);
}

// 4. Navigation mobile : toutes les rubriques accessibles
const layoutFile = 'app/layouts/default.vue';
const links = [['/appareils', 'devices', 'Appareils'], ['/notifications', 'notifications', 'Alertes'], ['/compte', 'settings', 'Compte']]
  .map(([href, icon, label]) => `<a href="${href}" class="flex flex-col items-center gap-gutter-xs text-label-sm font-label" :class="currentRoute === '${href}' ? 'text-primary' : 'text-on-surface-variant'"><span class="material-symbols-outlined text-[22px]" aria-hidden="true">${icon}</span><span>${label}</span></a>`)
  .join('\n        ');
save(layoutFile, fs.readFileSync(abs(layoutFile), 'utf8').replace(/<a\s+href="#plus"[\s\S]*?<\/a>/, () => links));
console.log(dry ? 'Simulation terminée' : 'Terminé. Annulation : node redesign.mjs --restore');
