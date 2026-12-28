import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '~/': path.resolve(__dirname, 'app').replace(/\\/g, '/') + '/',
      '#app': path.resolve(__dirname, 'mocks/nuxt-app.ts').replace(/\\/g, '/'),
    },
  },
  test: {
    environment: 'node',
    include: ['app/**/*.test.ts'],
  },
});
