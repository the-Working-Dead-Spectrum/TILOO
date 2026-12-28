// Mock of Nuxt's #app module for unit tests.
// Provides useRuntimeConfig so app code that calls it (e.g. app/utils/api.ts)
// runs outside of a Nuxt context.
export const useRuntimeConfig = () => ({
  public: {
    apiBase: 'http://localhost:3000',
    apiVersion: 'v1',
  },
});
