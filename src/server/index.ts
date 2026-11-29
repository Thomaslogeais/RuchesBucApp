import { Hono } from 'hono';
import { errorResponse } from './errors';
import { adminRoutes } from './routes/admin';
import { authRoutes } from './routes/auth';
import { contactRoutes } from './routes/contact';
import { memberRoutes } from './routes/member';
import { mediaRoutes } from './routes/media';
import { publicRoutes } from './routes/public';

/**
 * Worker unique : l'API Hono sous /api et les médias sous /media.
 * Le site React (fichiers statiques) est servi directement par Cloudflare
 * (voir « assets » dans wrangler.jsonc) sans passer par ce code.
 */
const app = new Hono<{ Bindings: Env }>();

app.onError((error, c) => errorResponse(c, error));

app.get('/api/health', (c) => c.json({ status: 'ok' }));
app.route('/api', publicRoutes);
// Connexion avant l'administration : /api/admin/login et /api/admin/session restent accessibles sans session
app.route('/api', authRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/private', memberRoutes);
app.route('/api', contactRoutes);
app.route('/', mediaRoutes);

// Toute autre adresse /api ou /media inconnue : erreur JSON (jamais la page HTML du site)
app.notFound((c) => c.json({ error: { code: 'not_found', message: 'Ressource introuvable.' } }, 404));

export default app;
