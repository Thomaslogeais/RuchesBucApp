import { Hono } from 'hono';

/**
 * Worker unique : l'API Hono sous /api et les médias sous /media.
 * Le site React (fichiers statiques) est servi directement par Cloudflare
 * (voir « assets » dans wrangler.jsonc) sans passer par ce code.
 */
const app = new Hono<{ Bindings: Env }>();

app.get('/api/health', (c) => c.json({ status: 'ok' }));

// Toute autre adresse /api inconnue : erreur JSON (jamais la page HTML du site)
app.all('/api/*', (c) => c.json({ error: { code: 'not_found', message: 'Ressource introuvable.' } }, 404));

export default app;
