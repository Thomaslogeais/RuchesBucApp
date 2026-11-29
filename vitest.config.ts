import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import path from 'node:path';

// Deux familles de tests :
// - « client » : composants React, dans un faux navigateur (jsdom) ;
// - « server » : l'API Hono, dans le vrai moteur Workers, avec une base D1 de test.
export default defineConfig(async () => {
  const migrations = await readD1Migrations(path.join(__dirname, 'migrations'));

  return {
    test: {
      projects: [
        {
          plugins: [react()],
          resolve: { alias: { '@': path.resolve(__dirname, './src/client') } },
          test: {
            name: 'client',
            environment: 'jsdom',
            globals: true,
            css: true,
            setupFiles: ['./src/client/test/setup.ts'],
            include: ['src/client/**/*.test.{ts,tsx}'],
          },
        },
        {
          plugins: [
            cloudflareTest({
              wrangler: { configPath: './wrangler.jsonc' },
              miniflare: {
                // Secrets de test uniquement (jamais utilisés en production)
                bindings: {
                  TEST_MIGRATIONS: migrations,
                  ADMIN_PASSWORD: 'admin-mot-de-passe-de-test-tres-long',
                  MEMBER_PASSWORD: 'adherent-mot-de-passe-de-test-tres-long',
                  RESEND_API_KEY: '',
                },
              },
            }),
          ],
          test: {
            name: 'server',
            include: ['src/server/**/*.test.ts'],
            setupFiles: ['./src/server/test/apply-migrations.ts'],
          },
        },
      ],
    },
  };
});
