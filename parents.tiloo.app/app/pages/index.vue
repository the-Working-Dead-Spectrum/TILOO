<template>
  <div class="auth-page login">
    <div class="brand">
      <div class="logo"><span class="material-symbols-outlined" aria-hidden="true">family_restroom</span> TILOO Parent</div>
      <div>
        <h1>Le temps d’écran de vos enfants, au même endroit.</h1>
        <ul>
          <li v-for="f in features" :key="f.text">
            <span class="material-symbols-outlined" aria-hidden="true">{{ f.icon }}</span>{{ f.text }}
          </li>
        </ul>
      </div>
      <p>Centre de pilotage familial</p>
    </div>

    <main>
      <div class="box">
        <div class="logo mobile"><span class="material-symbols-outlined" aria-hidden="true">family_restroom</span> TILOO Parent</div>
        <h2>Connexion</h2>
        <p class="muted">Accédez à votre espace parent.</p>

        <form novalidate @submit.prevent="handleLogin">
          <label for="email">E-mail</label>
          <input id="email" v-model="loginForm.email" type="email" autocomplete="email" placeholder="parent@example.com" :aria-invalid="!!errors.email" />
          <span v-if="errors.email" class="err">{{ errors.email }}</span>

          <div class="line">
            <label for="password">Mot de passe</label>
            <a href="/mot-de-passe-oublie">Mot de passe oublié ?</a>
          </div>
          <div class="pwd">
            <input id="password" v-model="loginForm.password" :type="passwordVisible ? 'text' : 'password'" autocomplete="current-password" :aria-invalid="!!errors.password" />
            <button type="button" :aria-label="passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" @click="passwordVisible = !passwordVisible">
              <span class="material-symbols-outlined" aria-hidden="true">{{ passwordVisible ? 'visibility_off' : 'visibility' }}</span>
            </button>
          </div>
          <span v-if="errors.password" class="err">{{ errors.password }}</span>

          <label class="check"><input v-model="loginForm.rememberMe" type="checkbox" /> Se souvenir de moi</label>

          <button type="submit" class="cta primary" :disabled="isLoading">{{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}</button>
        </form>

        <div v-if="authError" class="alert" role="alert">{{ authError }}</div>
        <button type="button" class="cta" :disabled="isLoading" @click="loginWithGoogle">Continuer avec Google</button>
        <p class="muted center">Nouveau ici ? <a href="/inscription">Créez un compte</a></p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
import { ref, computed } from 'vue';

definePageMeta({ layout: false });

const authStore = useAuthStore();
const features = [
  { icon: 'schedule', text: 'Fixez des limites quotidiennes' },
  { icon: 'assignment', text: 'Répondez aux demandes des enfants' },
  { icon: 'devices', text: 'Suivez les appareils de la famille' },
];
const loginForm = ref({ email: '', password: '', rememberMe: false });
const passwordVisible = ref(false);
const isLoading = computed(() => authStore.isLoading);
const authError = ref<string | null>(null);
const errors = ref({ email: null as string | null, password: null as string | null });

function validateForm(): boolean {
  const { email, password } = loginForm.value;
  errors.value.email = !email ? 'L’e-mail est requis.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Veuillez entrer une adresse e-mail valide.' : null;
  errors.value.password = !password ? 'Le mot de passe est requis.'
    : password.length < 10 ? 'Le mot de passe doit contenir au moins 10 caractères.' : null;
  return !errors.value.email && !errors.value.password;
}

async function signIn(action: () => Promise<unknown>, fallback: string) {
  authError.value = null;
  try {
    await action();
    await navigateTo('/tableau-de-bord');
  } catch (err: any) {
    if (err?.code === 'ACCOUNT_PENDING_VERIFICATION') {
      await navigateTo('/verification-otp');
      return;
    }
    authError.value = err?.message || fallback;
  }
}

function handleLogin() {
  if (!validateForm()) return;
  return signIn(() => authStore.login(loginForm.value.email, loginForm.value.password), 'Une erreur est survenue lors de la connexion.');
}

function loginWithGoogle() {
  return signIn(() => authStore.loginWithGoogle(), 'Une erreur est survenue lors de la connexion avec Google.');
}
</script>

<style scoped>
.login { min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; }
.brand { background: var(--parent-brand); color: #fff; padding: 48px; display: flex; flex-direction: column; justify-content: space-between; gap: 32px; }
.logo { display: flex; align-items: center; gap: 10px; font: 800 1.15rem Nunito, sans-serif; }
h1 { font: 800 2.4rem/1.15 Nunito, sans-serif; max-width: 18ch; margin-bottom: 28px; }
li { display: flex; gap: 12px; align-items: center; padding: 8px 0; }
main { display: grid; place-items: center; padding: 24px; background: #fff; }
.box { width: 100%; max-width: 380px; }
h2 { font: 800 1.75rem Nunito, sans-serif; }
.muted { color: var(--parent-muted); font-size: .9rem; margin: 4px 0 20px; }
.center { text-align: center; }
a { color: var(--parent-brand); font-weight: 600; }
form { display: grid; gap: 8px; }
label { font-size: .85rem; font-weight: 600; }
.line { display: flex; justify-content: space-between; gap: 8px; font-size: .8rem; margin-top: 8px; }
input:not([type='checkbox']) { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid; }
.pwd { position: relative; }
.pwd input { padding-right: 48px !important; }
.pwd button { position: absolute; right: 4px; top: 4px; width: 36px; height: 36px; color: var(--parent-muted); }
.check { display: flex; align-items: center; gap: 8px; font-weight: 400; margin: 8px 0; }
.cta { width: 100%; min-height: 44px; border: 1px solid var(--parent-border); font-weight: 600; }
.cta.primary { background: var(--parent-brand); color: #fff; }
.cta:disabled { opacity: .6; }
form + .cta, .alert + .cta { margin-top: 12px; }
.err { color: #ba1a1a; font-size: .8rem; }
.alert { margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: #fdeaea; color: #ba1a1a; font-size: .85rem; }
.mobile { display: none; color: var(--parent-brand); margin-bottom: 32px; }
@media (max-width: 900px) { .login { grid-template-columns: 1fr; } .brand { display: none; } .mobile { display: flex; } }
</style>
