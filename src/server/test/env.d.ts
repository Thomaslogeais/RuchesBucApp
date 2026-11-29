import type { D1Migration } from 'cloudflare:test';

// Bindings ajoutés uniquement pour les tests (voir vitest.config.ts)
declare global {
  namespace Cloudflare {
    interface Env {
      TEST_MIGRATIONS: D1Migration[];
    }
  }
}
