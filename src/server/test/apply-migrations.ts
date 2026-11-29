import { applyD1Migrations } from 'cloudflare:test';
import { env } from 'cloudflare:workers';

// Avant les tests du serveur : la base D1 de test reçoit toutes les migrations du dossier migrations/
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
