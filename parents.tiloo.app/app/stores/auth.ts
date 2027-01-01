import { defineStore } from 'pinia';
import {
  browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword, GoogleAuthProvider,
  sendEmailVerification, setPersistence, signInWithEmailAndPassword, signInWithPopup, signOut, type User,
} from 'firebase/auth';
import type { GuardianDto } from '~/types/api';
import { authApi, ApiError } from '~/utils/api';
import { errorMessage } from '~/utils/errors';
import { getFirebaseAuth } from '~/plugins/firebase.client';

export const VERIFICATION_SENT_KEY = 'tiloo:verification-sent-at';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    guardian: null as GuardianDto | null,
    /** A Firebase session exists, whatever the state of the TILOO account. */
    isAuthenticated: false,
    isLoading: false,
    error: null as string | null,
  }),

  getters: {
    guardianEmail: (state) => state.guardian?.email ?? null,
    guardianRole: (state) => state.guardian?.role ?? null,
    isActive: (state) => state.guardian?.isActive ?? false,
    isPending: (state) => state.guardian !== null && !state.guardian.isActive,
  },

  actions: {
    clear() {
      this.guardian = null;
      this.isAuthenticated = false;
    },

    async syncSession(user: User) {
      const response = await authApi.sync({
        firebaseUid: user.uid,
        email: user.email ?? '',
        emailVerified: user.emailVerified,
      });
      this.guardian = {
        id: response.user.id,
        email: response.user.email,
        role: 'parent',
        isActive: response.user.status === 'active',
      };
      this.isAuthenticated = true;
      this.error = null;
    },

    async restore() {
      const auth = getFirebaseAuth();
      await auth.authStateReady();
      const user = auth.currentUser;
      if (!user) return this.clear();
      if (this.guardian) return;

      try {
        await this.syncSession(user);
      } catch (err) {
        this.error = errorMessage(err);
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          await signOut(auth);
          this.clear();
        } else {
          // Temporary failure: keep the session, pages offer to retry.
          this.isAuthenticated = true;
        }
      }
    },

    async signIn(action: () => Promise<User>) {
      this.isLoading = true;
      this.error = null;
      try {
        const user = await action();
        try {
          await this.syncSession(user);
        } catch (err) {
          await signOut(getFirebaseAuth());
          this.clear();
          throw err;
        }
      } catch (err) {
        this.error = errorMessage(err);
        throw err;
      } finally {
        this.isLoading = false;
      }
    },

    login(email: string, password: string, rememberMe: boolean) {
      return this.signIn(async () => {
        const auth = getFirebaseAuth();
        await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
        return (await signInWithEmailAndPassword(auth, email, password)).user;
      });
    },

    loginWithGoogle() {
      return this.signIn(async () => (await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider())).user);
    },

    register(email: string, password: string) {
      return this.signIn(async () => {
        const { user } = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
        // A failed send is not fatal: the verification page sends it again.
        await this.sendVerification().catch(() => undefined);
        return user;
      });
    },

    async sendVerification() {
      const user = getFirebaseAuth().currentUser;
      if (!user) throw new Error('Votre session a expiré. Reconnectez-vous.');
      await sendEmailVerification(user, { url: `${window.location.origin}/verification-email` });
      sessionStorage.setItem(VERIFICATION_SENT_KEY, String(Date.now()));
    },

    /** Returns true once the address is verified and the account activated. */
    async confirmEmail() {
      const user = getFirebaseAuth().currentUser;
      if (!user) throw new Error('Votre session a expiré. Reconnectez-vous.');
      await user.reload();
      if (!user.emailVerified) return false;
      await user.getIdToken(true);
      await this.syncSession(user);
      return this.isActive;
    },

    async logout() {
      await signOut(getFirebaseAuth());
      this.clear();
    },
  },
});
