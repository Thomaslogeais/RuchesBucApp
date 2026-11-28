/**
 * Relais Cloudflare Pages → API Render.
 *
 * Le site et l'API sont ainsi servis depuis la MÊME adresse (ex. https://ruches.pages.dev/api/...) :
 * - le cookie de session est « first-party » (sinon bloqué par les navigateurs entre deux domaines) ;
 * - aucun réglage CORS n'est nécessaire côté navigateur.
 *
 * Variables à définir dans Cloudflare Pages (Settings → Variables and Secrets) :
 * - API_ORIGIN           : https://ruches-de-buc-api.onrender.com  (sans /api à la fin)
 * - PROXY_SHARED_SECRET  : même valeur que sur Render (type « Secret »)
 */

const HOP_BY_HOP = ['host', 'connection', 'x-proxy-secret', 'x-client-ip', 'cf-connecting-ip', 'x-forwarded-for'];

/** @param {{ request: Request, env: { API_ORIGIN?: string, PROXY_SHARED_SECRET?: string } }} context */
export async function proxyToApi(context) {
  const { request, env } = context;
  if (!env.API_ORIGIN || !env.PROXY_SHARED_SECRET) {
    return new Response('Configuration du relais incomplète (API_ORIGIN, PROXY_SHARED_SECRET).', { status: 500 });
  }

  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, env.API_ORIGIN);

  const headers = new Headers(request.headers);
  // Jamais d'en-tête de confiance venant du navigateur : ils sont remplacés ci-dessous
  for (const name of HOP_BY_HOP) headers.delete(name);
  headers.set('X-Proxy-Secret', env.PROXY_SHARED_SECRET);
  headers.set('X-Client-IP', request.headers.get('CF-Connecting-IP') ?? '');

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  /** @type {RequestInit & { cf?: Record<string, unknown> }} */
  const init = {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  };

  // Les images ont des noms uniques et ne changent jamais : mises en cache par Cloudflare,
  // elles s'affichent même quand le serveur Render gratuit est endormi.
  if (url.pathname.startsWith('/media/') && request.method === 'GET') {
    init.cf = { cacheEverything: true, cacheTtlByStatus: { '200-299': 31536000, 404: 60, '500-599': 0 } };
  }

  try {
    const response = await fetch(target, init);
    // Transmet statut et en-têtes (dont Set-Cookie) tels quels
    return new Response(response.body, response);
  } catch {
    return new Response(
      JSON.stringify({ error: { code: 'unavailable', message: 'Le serveur est momentanément indisponible. Réessayez dans un instant.' } }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    );
  }
}
