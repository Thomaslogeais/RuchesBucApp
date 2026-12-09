import { Hono } from 'hono';
import { z } from 'zod';
import { ApiError, parseOrThrow } from '../errors';
import { enforceRateLimit } from '../rateLimit';

/**
 * Formulaires de contact et d'adhésion : envoi d'un e-mail à l'association via Resend.
 * Règle : « sent » uniquement si Resend a confirmé l'envoi. Sans configuration (clé ou
 * destinataire absents), réponse 503 explicite : jamais de faux succès.
 */
export const contactRoutes = new Hono<{ Bindings: Env }>();

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE = /^\d{10}$/;
const SUBJECT_LABELS = {
  adhesion: 'Adhésion',
  information: 'Information',
  formation: 'Formation',
  partenariat: 'Partenariat',
  autre: 'Autre',
} as const;

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const email = z.string().trim().max(254).regex(EMAIL);

const contactSchema = z
  .object({
    last_name: text(1, 80),
    first_name: text(1, 80),
    email,
    phone: z
      .string()
      .trim()
      .max(10)
      .refine((value) => value === '' || PHONE.test(value))
      .default(''),
    subject: z.enum(Object.keys(SUBJECT_LABELS) as [keyof typeof SUBJECT_LABELS, ...(keyof typeof SUBJECT_LABELS)[]]),
    message: text(10, 2000),
    consent: z.literal(true),
  })
  .strict();

const membershipSchema = z
  .object({
    last_name: text(1, 80),
    first_name: text(1, 80),
    address: text(5, 200),
    email,
    phone: z.string().trim().regex(PHONE),
    message: text(10, 2000),
    consent: z.literal(true),
  })
  .strict();

async function sendEmail(env: Env, subject: string, body: string, replyTo: string): Promise<void> {
  if (!env.RESEND_API_KEY || !env.CONTACT_RECIPIENT_ADDRESS || !env.CONTACT_FROM_ADDRESS) {
    throw new ApiError(
      503,
      'email_not_configured',
      "Le service d'envoi de messages n'est pas configuré. Votre message n'a pas été envoyé : écrivez directement à l'association.",
    );
  }
  let response: Response;
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM_ADDRESS,
        // Plusieurs destinataires possibles, séparés par des virgules
        to: env.CONTACT_RECIPIENT_ADDRESS.split(',').map((address) => address.trim()).filter(Boolean),
        reply_to: replyTo,
        subject,
        text: body,
      }),
    });
  } catch {
    response = new Response(null, { status: 599 });
  }
  if (!response.ok) {
    // Seul le code d'état est journalisé : jamais le contenu du message ni la clé
    console.error('Échec Resend', response.status);
    throw new ApiError(
      502,
      'email_delivery_failed',
      "L'envoi du message a échoué. Réessayez plus tard ou écrivez directement à l'association.",
    );
  }
}

async function readBody(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}

contactRoutes.post('/contact', async (c) => {
  await enforceRateLimit(c, 'contact', 5, 60);
  const data = parseOrThrow(contactSchema, await readBody(c.req.raw));
  await sendEmail(
    c.env,
    `[Site] Contact — ${SUBJECT_LABELS[data.subject]}`,
    [
      'Nouveau message depuis le site.',
      '',
      `Nom : ${data.last_name}`,
      `Prénom : ${data.first_name}`,
      `E-mail : ${data.email}`,
      `Téléphone : ${data.phone || 'non renseigné'}`,
      `Objet : ${SUBJECT_LABELS[data.subject]}`,
      '',
      data.message,
    ].join('\n'),
    data.email,
  );
  return c.json({ status: 'sent' });
});

contactRoutes.post('/contact/membership', async (c) => {
  await enforceRateLimit(c, 'contact', 5, 60);
  const data = parseOrThrow(membershipSchema, await readBody(c.req.raw));
  await sendEmail(
    c.env,
    "[Site] Demande d'adhésion",
    [
      "Nouvelle demande d'adhésion depuis le site (à étudier par le bureau).",
      '',
      `Nom : ${data.last_name}`,
      `Prénom : ${data.first_name}`,
      `Adresse : ${data.address}`,
      `E-mail : ${data.email}`,
      `Téléphone : ${data.phone}`,
      '',
      data.message,
    ].join('\n'),
    data.email,
  );
  return c.json({ status: 'sent' });
});
