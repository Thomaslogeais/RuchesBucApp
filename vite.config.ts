import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import path from 'node:path';

// Le plugin Cloudflare fait tourner le Worker (API Hono, D1, R2) avec le site React,
// en local comme au build : une seule commande, une seule adresse.
export default defineConfig({
  plugins: [react(), cloudflare()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/client'),
    },
  },
});
