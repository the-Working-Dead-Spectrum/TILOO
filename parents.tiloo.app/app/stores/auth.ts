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
  onAuthStateChanged,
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

export class PendingVerificationError extends Error {
  code = 'ACCOUNT_PENDING_VERIFICATION';

  constructor() {
    super('Votre compte doit être activé par validation de l’adresse e-mail.');
    this.name = 'PendingVerificationError';
  }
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
    guardianId: (state) => state.guardian?.id ?? null,
    guardianRoles: (state) => state.guardian ? [state.guardian.role] : [],
    isParent: (state) => state.guardian?.role === 'parent',
    isActive: (state) => state.guardian?.isActive ?? false,
  },

  actions: {
    setTokens(tokens: { accessToken: string; refreshToken: string }) {
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;
    },

    setGuardian(guardian: GuardianDto) {
      if (!guardian.isActive) {
        this.guardian = null;
        this.isAuthenticated = false;
        return;
      }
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

    async restore(): Promise<boolean> {
      if (this.isAuthenticated) return true;

      const auth = getAuth(getFirebaseApp());
      return new Promise<boolean>((resolve) => {
        const unsubscribe = onAuthStateChanged(
          auth,
          async (currentUser) => {
            unsubscribe();
            if (!currentUser) {
              resolve(false);
              return;
            }

            try {
              const idToken = await currentUser.getIdToken();
              setIdToken(idToken);

              const response = await authApi.sync({
                firebaseUid: currentUser.uid,
                email: currentUser.email ?? '',
                emailVerified: currentUser.emailVerified,
              });

              if (response.user.status === 'pending') {
                // Account exists but not yet activated
                this.setGuardian({
                  id: response.user.id,
                  email: response.user.email,
                  role: 'parent',
                  isActive: false,
                });
                resolve(true);
                return;
              }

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

              resolve(true);
            } catch {
              resolve(false);
            }
          },
          () => {
            resolve(false);
          },
        );
      });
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

        if (response.user.status === 'pending') {
          throw new PendingVerificationError();
        }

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
        

        if (response.user.status === 'pending') {
          throw new PendingVerificationError();
        }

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

        if (response.user.status === 'pending') {
          throw new PendingVerificationError();
        }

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

    async completePendingVerification() {
      const profile = await authApi.profile();
      if (profile.status !== 'active') {
        throw new PendingVerificationError();
      }
      this.setGuardian({
        id: profile.id,
        email: profile.email,
        role: 'parent',
        isActive: true,
      });
      const token = getIdToken();
      if (token) {
        this.setTokens({ accessToken: token, refreshToken: token });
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
