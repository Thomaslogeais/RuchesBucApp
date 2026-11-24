import { describe, it, expect } from 'vitest';
import { mockContactService } from './contactService';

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
