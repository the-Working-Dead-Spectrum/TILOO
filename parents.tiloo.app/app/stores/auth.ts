import { defineStore } from 'pinia';
import type { GuardianDto } from '~/types/api';
import { authApi, setIdToken, getIdToken, ApiError } from '~/utils/api';
import {
  getAuth,
  createUserWithEmailAndPassword,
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
    },

    async login(email: string, password: string) {
      this.isLoading = true;
      this.error = null;

      try {
        const firebaseApp = getFirebaseApp();
        const auth = getAuth(firebaseApp);
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await userCredential.user.getIdToken();

        setIdToken(idToken);

        const response = await authApi.sync({
          firebaseUid: userCredential.user.uid,
          email: userCredential.user.email ?? email,
          emailVerified: userCredential.user.emailVerified,
        });

        this.setGuardian({
          id: response.user.id,
          email: response.user.email,
          role: 'parent',
          isActive: response.user.status === 'active',
        });

        this.setTokens({
          accessToken: idToken,
          refreshToken: idToken,
        });

        return response;
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 401) {
            this.error = 'E-mail ou mot de passe incorrect.';
          } else if (err.status === 403 || err.code === 'ACCOUNT_LOCKED') {
            this.error = 'Trop de tentatives de connexion. Veuillez réessayer plus tard.';
          } else {
            this.error = err.message || 'Une erreur est survenue lors de la connexion.';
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
        const idToken = await userCredential.user.getIdToken();

        setIdToken(idToken);

        const response = await authApi.sync({
          firebaseUid: userCredential.user.uid,
          email: userCredential.user.email ?? '',
          emailVerified: userCredential.user.emailVerified,
        });
        

        this.setGuardian({
          id: response.user.id,
          email: response.user.email,
          role: 'parent',
          isActive: response.user.status === 'active',
        });

        this.setTokens({
          accessToken: idToken,
          refreshToken: idToken,
        });

        return response;
      } catch (err) {
        if (err instanceof ApiError) {
          this.error = err.message || 'Une erreur est survenue lors de la connexion avec Google.';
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

    async register(email: string, password: string) {
      this.isLoading = true;
      this.error = null;

      try {
        const firebaseApp = getFirebaseApp();
        const auth = getAuth(firebaseApp);
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const idToken = await userCredential.user.getIdToken();

        setIdToken(idToken);

        const response = await authApi.sync({
          firebaseUid: userCredential.user.uid,
          email: userCredential.user.email ?? email,
          emailVerified: userCredential.user.emailVerified,
        });

        this.setGuardian({
          id: response.user.id,
          email: response.user.email,
          role: 'parent',
          isActive: response.user.status === 'active',
        });

        this.setTokens({
          accessToken: idToken,
          refreshToken: idToken,
        });

        return response;
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 409) {
            this.error = 'Un compte avec cette adresse e-mail existe déjà.';
          } else {
            this.error = err.message || 'Une erreur est survenue lors de la création du compte.';
          }
        } else if (err instanceof Error) {
          this.error = err.message || 'Une erreur est survenue lors de la création du compte.';
        } else {
          this.error = 'Une erreur est survenue lors de la création du compte.';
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
