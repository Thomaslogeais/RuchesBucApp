/**
 * Client HTTP centralisé pour l'API FastAPI.
 * - URL de base lue depuis VITE_API_URL (voir .env.example) ;
 * - toutes les erreurs réseau et HTTP sont converties en ApiClientError ;
 * - aucune donnée saisie n'est journalisée.
 */

export const API_BASE_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'validation' | 'unavailable' | 'unknown';

export class ApiClientError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly code: string | null;

  constructor(kind: ApiErrorKind, message: string, status: number | null = null, code: string | null = null) {
    super(message);
    this.name = 'ApiClientError';
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

// 60 s : le serveur Render gratuit peut mettre jusqu’à une minute à se réveiller après une période sans visite
const DEFAULT_TIMEOUT_MS = 60_000;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

/** Lit le corps d'erreur FastAPI (format { error: { code, message } }) sans jamais l'exposer brut. */
async function readErrorBody(response: Response): Promise<{ code: string | null; message: string | null }> {
  try {
    const data: unknown = await response.json();
    if (typeof data === 'object' && data !== null && 'error' in data) {
      const error = (data as { error: { code?: unknown; message?: unknown } }).error;
      return {
        code: typeof error.code === 'string' ? error.code : null,
        message: typeof error.message === 'string' ? error.message : null,
      };
    }
  } catch {
    // Corps non JSON : on ignore et on utilise le statut HTTP
  }
  return { code: null, message: null };
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  // Propage l'annulation venant de l'appelant (ex. démontage d'un composant)
  options.signal?.addEventListener('abort', () => {
    controller.abort();
  });

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...options.headers,
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
      // Envoie le cookie de session HttpOnly (origines autorisées par le serveur uniquement)
      credentials: 'include',
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      if (options.signal?.aborted) throw error;
      throw new ApiClientError('timeout', 'Le serveur met trop de temps à répondre. Réessayez dans un instant.');
    }
    throw new ApiClientError('network', 'Impossible de joindre le serveur. Vérifiez votre connexion.');
  } finally {
    clearTimeout(timer);
  }

  if (response.ok) {
    // 204 (ex. suppression) : aucun corps à lire
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  const { code, message } = await readErrorBody(response);

  if (response.status === 422) {
    throw new ApiClientError('validation', message ?? 'Certaines données sont invalides.', 422, code);
  }
  if (response.status === 503) {
    throw new ApiClientError('unavailable', message ?? 'Le service est temporairement indisponible.', 503, code);
  }
  if (response.status >= 400 && response.status < 500) {
    throw new ApiClientError('http', message ?? 'La requête a été refusée.', response.status, code);
  }
  throw new ApiClientError('unknown', message ?? 'Une erreur inattendue est survenue.', response.status, code);
}


/**
 * Adresse complète d'un média servi par l'API (/media/...).
 * Les photos sont stockées sur le serveur de l'API, pas sur le site : avec une API
 * sur un autre domaine (production), le chemin est préfixé par l'origine de l'API.
 */
export function mediaUrl(path: string): string {
  if (!path.startsWith('/media/')) return path;
  try {
    return `${new URL(API_BASE_URL).origin}${path}`;
  } catch {
    // API_BASE_URL relative (ex. '/api') : même origine que le site
    return path;
  }
}
