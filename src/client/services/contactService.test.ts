import { afterEach, describe, it, expect, vi } from 'vitest';
import { apiContactService, mockContactService } from './contactService';

const VALUES = {
  lastName: 'Dupont',
  firstName: 'Jeanne',
  email: 'jeanne@exemple.fr',
  phone: '',
  subject: 'information' as const,
  message: 'Bonjour, je souhaiterais en savoir plus.',
  consent: true as const,
};

describe('mockContactService', () => {
  it('ne déclare jamais un envoi réel : le statut est toujours "mock"', async () => {
    const outcome = await mockContactService.sendContact(VALUES);
    expect(outcome.status).toBe('mock');
  });
});

describe('apiContactService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('envoie les champs attendus par le serveur (snake_case), pour les deux formulaires', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response('{"status":"sent"}', { status: 200, headers: { 'Content-Type': 'application/json' } })),
    );
    await apiContactService.sendContact(VALUES);
    await apiContactService.sendMembershipRequest({
      lastName: VALUES.lastName,
      firstName: VALUES.firstName,
      email: VALUES.email,
      message: VALUES.message,
      consent: VALUES.consent,
      address: '1 rue des Abeilles, Buc', phone: '0612345678',
    });
    const bodies = fetchSpy.mock.calls.map(([, init]) => JSON.parse(init?.body as string) as Record<string, unknown>);
    for (const body of bodies) {
      expect(body).toMatchObject({ last_name: 'Dupont', first_name: 'Jeanne' });
      expect(body).not.toHaveProperty('lastName');
    }
    expect(bodies[1]).not.toHaveProperty('subject');
  });
});
