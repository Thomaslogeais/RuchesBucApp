import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { z } from 'zod';

/**
 * Erreur métier, renvoyée au format JSON uniforme de l'API :
 * { "error": { "code": "...", "message": "..." } }
 */
export class ApiError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export function errorResponse(c: Context, error: unknown) {
  if (error instanceof ApiError) {
    return c.json({ error: { code: error.code, message: error.message } }, error.status);
  }
  // Détail technique uniquement dans les journaux Cloudflare, jamais renvoyé au visiteur
  console.error('Erreur inattendue', error);
  return c.json({ error: { code: 'internal_error', message: 'Une erreur inattendue est survenue.' } }, 500);
}

/** Valide une donnée reçue ; en cas d'erreur, seuls les champs fautifs sont renvoyés, jamais les valeurs. */
export function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map((issue) => issue.path.join('.')).filter(Boolean))];
    throw new ApiError(
      422,
      'validation_error',
      fields.length ? `Certaines données sont invalides : ${fields.join(', ')}.` : 'Certaines données sont invalides.',
    );
  }
  return result.data;
}

/** Identifiant numérique d'une URL (/api/albums/12). */
export function parseId(raw: string | undefined): number {
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0) throw new ApiError(404, 'not_found', 'Ressource introuvable.');
  return id;
}
