import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Configuration des tests Vitest (typée séparément pour éviter les conflits
// de types entre la copie de Vite utilisée par Vitest et celle du projet).
const vitestConfig = {
  globals: true,
  environment: 'jsdom',
  setupFiles: ['./src/test/setup.ts'],
  css: true,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: vitestConfig,
} as ReturnType<typeof defineConfig> & { test: typeof vitestConfig });




