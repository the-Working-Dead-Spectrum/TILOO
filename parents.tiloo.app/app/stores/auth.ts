import { defineStore } from 'pinia';
import type { GuardianDto } from '~/types/api';
import { authApi, ApiError } from '~/utils/api';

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
    },

    async login(email: string, password: string) {
      this.isLoading = true;
      this.error = null;

      try {
        const response = await authApi.login({ email, password });
        this.setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        });
        this.setGuardian(response.guardian);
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
        } else {
          this.error = 'Une erreur est survenue lors de la connexion.';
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
        const response = await authApi.register({ email, password });
        this.setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        });
        this.setGuardian(response.guardian);
        return response;
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 409) {
            this.error = 'Un compte avec cette adresse e-mail existe déjà.';
          } else {
            this.error = err.detail || 'Une erreur est survenue lors de la création du compte.';
          }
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
        if (this.refreshToken) {
          await authApi.logout({ refreshToken: this.refreshToken });
        }
      } catch {
        // Ignore logout errors, clear state anyway
      } finally {
        this.clear();
      }
    },

    async refresh() {
      if (!this.refreshToken) {
        throw new Error('Aucun refresh token disponible');
      }

      try {
        const response = await authApi.refresh({ refreshToken: this.refreshToken });
        this.setTokens({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken
        });
        this.setGuardian(response.guardian);
        return response;
      } catch (err) {
        this.clear();
        throw err;
      }
    }
  }
});
