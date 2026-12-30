import { defineStore } from 'pinia';
import type { GuardianDto } from '~/types/api';
import { authApi, setIdToken, setMfaProof, getIdToken, ApiError } from '~/utils/api';
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  type User,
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
    guardianRoles: (state) => state.guardian?.roles ?? (state.guardian?.role ? [state.guardian.role] : []),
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

    setGuardianFromProfile(profile: Awaited<ReturnType<typeof authApi.profile>>) {
      this.setGuardian({
        id: profile.id,
        email: profile.email,
        role: profile.roles[0] ?? 'user',
        roles: profile.roles,
        mfaEnabled: profile.mfaEnabled,
        isActive: profile.status === 'active',
      });
    },

    async restore(): Promise<boolean> {
      if (this.isAuthenticated) return true;

      const auth = getAuth(getFirebaseApp());
      const user = await new Promise<User | null>((resolve, reject) => {
        let unsubscribe: (() => void) | undefined;
        unsubscribe = onAuthStateChanged(
          auth,
          (currentUser) => {
            unsubscribe?.();
            resolve(currentUser);
          },
          reject,
        );
      });
      if (!user) return false;

      const idToken = await user.getIdToken();
      setIdToken(idToken);
      localStorage.setItem('id_token', idToken);
      await authApi.sync({
        firebaseUid: user.uid,
        email: user.email ?? '',
        emailVerified: user.emailVerified,
      });
      this.setGuardianFromProfile(await authApi.profile());
      return true;
    },

    clear() {
      this.accessToken = null;
      this.refreshToken = null;
      this.guardian = null;
      this.isAuthenticated = false;
      this.error = null;
      setIdToken(null);
      setMfaProof(null);
      localStorage.removeItem('id_token');
    },

    async login(email: string, password: string) {
      this.isLoading = true;
      this.error = null;
      setMfaProof(null);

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

        const profile = await authApi.profile();

        this.setGuardianFromProfile(profile);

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
      setMfaProof(null);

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

        const profile = await authApi.profile();

        this.setGuardianFromProfile(profile);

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
