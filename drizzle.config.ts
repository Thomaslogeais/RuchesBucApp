import { defineConfig } from 'drizzle-kit';

// Génère les migrations SQL (npm run db:generate) dans migrations/,
// appliquées ensuite par Wrangler (npm run db:migrate:local / db:migrate:remote).
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/db/schema.ts',
  out: './migrations',
});
