import { defineStore } from 'pinia';
import type { GuardianDto } from '~/types/api';
import { authApi, setIdToken, getIdToken, ApiError } from '~/utils/api';
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from 'firebase/auth';
import { getFirebaseApp } from '~/plugins/firebase.client';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  guardian: GuardianDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    accessToken: null,
    refreshToken: null,
    guardian: null,
    isAuthenticated: false,
    isLoading: false,
    error: null
  }),

  getters: {
    guardianEmail: (state) => state.guardian?.email ?? null,
    guardianRole: (state) => state.guardian?.role ?? null,
    guardianId: (state) => state.guardian?.id ?? null
  },

  actions: {
    setTokens(tokens: { accessToken: string; refreshToken: string }) {
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;
    },

    setGuardian(guardian: GuardianDto) {
      this.guardian = guardian;
      this.isAuthenticated = true;
    },

    clear() {
      this.accessToken = null;
      this.refreshToken = null;
      this.guardian = null;
      this.isAuthenticated = false;
      this.error = null;
      setIdToken(null);
      localStorage.removeItem('id_token');
    },

    async login(email: string, password: string) {
      this.isLoading = true;
      this.error = null;

      try {
        const firebaseApp = getFirebaseApp();
        const auth = getAuth(firebaseApp);
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        // Obtenir le Firebase ID Token et le persister pour les appels API authentifiés
        const idToken = await userCredential.user.getIdToken();
        setIdToken(idToken);
        localStorage.setItem('id_token', idToken);

        // Sync Firebase user with TILOO account (no auth token needed -
        // sync endpoint only needs firebaseUid and email)
        const response = await authApi.sync({
          firebaseUid: userCredential.user.uid,
          email: userCredential.user.email ?? email,
          emailVerified: userCredential.user.emailVerified,
        });

        console.log(response);

        this.setGuardian({
          id: response.user.id,
          email: response.user.email,
          role: response.user.role ?? 'user',
          isActive: response.user.status === 'active',
        });

        return response;
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 401) {
            this.error = 'E-mail ou mot de passe incorrect.';
          } else if (err.status === 403 || err.code === 'ACCOUNT_LOCKED') {
            this.error = 'Trop de tentatives de connexion. Veuillez réessayer plus tard.';
          } else {
            this.error = err.detail || 'Une erreur est survenue lors de la connexion.';
          }
        } else if (err instanceof Error) {
          this.error = err.message || 'Une erreur est survenue lors de la connexion.';
        } else {
          this.error = 'Une erreur est survenue lors de la connexion.';
        }
        throw err;
      } finally {
        this.isLoading = false;
      }
    },

    async loginWithGoogle() {
      this.isLoading = true;
      this.error = null;

      try {
        const firebaseApp = getFirebaseApp();
        const auth = getAuth(firebaseApp);
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);

        // Obtenir le Firebase ID Token et le persister pour les appels API authentifiés
        const idToken = await userCredential.user.getIdToken();
        setIdToken(idToken);
        localStorage.setItem('id_token', idToken);

        // Sync Firebase user with TILOO account (no auth token needed -
        // sync endpoint only needs firebaseUid and email)
        const response = await authApi.sync({
          firebaseUid: userCredential.user.uid,
          email: userCredential.user.email ?? '',
          emailVerified: userCredential.user.emailVerified,
        });

        this.setGuardian({
          id: response.user.id,
          email: response.user.email,
          role: response.user.role ?? 'user',
          isActive: response.user.status === 'active',
        });

        return response;
      } catch (err) {
        if (err instanceof ApiError) {
          this.error = err.detail || 'Une erreur est survenue lors de la connexion avec Google.';
        } else if (err instanceof Error) {
          this.error = err.message || 'Une erreur est survenue lors de la connexion avec Google.';
        } else {
          this.error = 'Une erreur est survenue lors de la connexion avec Google.';
        }
        throw err;
      } finally {
        this.isLoading = false;
      }
    },

    async logout() {
      try {
        await authApi.logout();
      } catch {
        // Ignore logout errors, clear state anyway
      } finally {
        try {
          const firebaseApp = getFirebaseApp();
          const auth = getAuth(firebaseApp);
          await signOut(auth);
        } catch {
          // Ignore Firebase sign out errors
        }
        this.clear();
      }
    },

    async refresh() {
      const currentToken = getIdToken();
      if (!currentToken) {
        throw new Error('Aucun token d\'authentification disponible');
      }

      try {
        const firebaseApp = getFirebaseApp();
        const auth = getAuth(firebaseApp);
        const user = auth.currentUser;
        if (!user) {
          throw new Error('Aucun utilisateur Firebase connecté');
        }
        const idToken = await user.getIdToken(true);

        setIdToken(idToken);
        localStorage.setItem('id_token', idToken);

        this.setTokens({
          accessToken: idToken,
          refreshToken: idToken,
        });

        return { accessToken: idToken, refreshToken: idToken };
      } catch (err) {
        this.clear();
        throw err;
      }
    }
  }
});
