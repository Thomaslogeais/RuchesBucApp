import type { ContactSubmission } from '@/features/contact/contactSchema';
import type { MembershipSubmission } from '@/features/contact/membershipSchema';
import { apiRequest } from '@/services/api';

/**
 * Résultat réel d'une tentative d'envoi.
 * - 'sent'  : le backend a confirmé la réception (phase 2 uniquement)
 * - 'mock'  : développement — aucun e-mail n'a été envoyé
 */
export type SubmissionOutcome = { status: 'sent' } | { status: 'mock' };

export interface ContactService {
  sendContact(values: ContactSubmission): Promise<SubmissionOutcome>;
  sendMembershipRequest(values: MembershipSubmission): Promise<SubmissionOutcome>;
}

/** Délai simulé pour rendre visibles les états de chargement en développement */
const MOCK_DELAY_MS = 900;

/**
 * Mock de développement explicite : n'envoie RIEN.
 * Il est utilisé tant que le backend Hono n'est pas implémenté.
 * Les données sont journalisées dans la console (dev uniquement) sans quitter le navigateur.
 */
export const mockContactService: ContactService = {
  async sendContact(values: ContactSubmission) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
    if (import.meta.env.DEV) {
      console.info('[MOCK contact] Aucun e-mail envoyé. Données :', { subject: values.subject });
    }
    return { status: 'mock' };
  },
  async sendMembershipRequest(values: MembershipSubmission) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
    if (import.meta.env.DEV) {
      console.info('[MOCK adhésion] Aucun e-mail envoyé. Demande reçue en mode démonstration.', {
        hasPhone: values.phone.length > 0,
      });
    }
    return { status: 'mock' };
  },
};

/**
 * Implémentation HTTP : POST /api/contact et /api/contact/membership.
 * - 200 { status: "sent" } : envoi confirmé par le serveur → 'sent' ;
 * - 503 (service d'envoi non configuré) ou toute erreur → ApiClientError, jamais un faux succès.
 */
/** Le serveur attend les noms de champs en snake_case (last_name, first_name) */
function toApiBody<T extends { lastName: string; firstName: string }>({ lastName, firstName, ...rest }: T) {
  return { last_name: lastName, first_name: firstName, ...rest };
}

export const apiContactService: ContactService = {
  async sendContact(values) {
    await apiRequest<{ status: 'sent' }>('/contact', {
      method: 'POST',
      body: toApiBody(values),
    });
    return { status: 'sent' };
  },
  async sendMembershipRequest(values) {
    await apiRequest<{ status: 'sent' }>('/contact/membership', {
      method: 'POST',
      body: toApiBody(values),
    });
    return { status: 'sent' };
  },
};

/** Par défaut, l'API est utilisée. Le mock reste disponible uniquement si on le demande explicitement. */
export const contactService: ContactService =
  import.meta.env.VITE_USE_MOCK_CONTACT === 'true' ? mockContactService : apiContactService;
