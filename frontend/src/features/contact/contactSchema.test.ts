import { describe, it, expect } from 'vitest';
import { contactSchema } from './contactSchema';
import { membershipSchema } from './membershipSchema';

const VALID_CONTACT = {
  lastName: 'Dupont',
  firstName: 'Jeanne',
  email: 'jeanne@exemple.fr',
  phone: '',
  subject: 'information',
  message: 'Bonjour, je souhaiterais en savoir plus.',
  consent: true,
};

const VALID_MEMBERSHIP = {
  lastName: 'Martin',
  firstName: 'Paul',
  address: '12 rue des Abeilles, 78530 Buc',
  email: 'paul@exemple.fr',
  phone: '0612345678',
  message: 'Je suis débutant et je souhaiterais rejoindre l\u2019association.',
  consent: true,
};

describe('contactSchema', () => {
  it('accepte un formulaire complet et valide', () => {
    expect(contactSchema.safeParse(VALID_CONTACT).success).toBe(true);
  });

  it('refuse un nom vide', () => {
    const result = contactSchema.safeParse({ ...VALID_CONTACT, lastName: '   ' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Le nom est obligatoire.');
  });

  it('refuse un prénom vide', () => {
    const result = contactSchema.safeParse({ ...VALID_CONTACT, firstName: '' });
    expect(result.success).toBe(false);
  });

  it('refuse une adresse e-mail invalide', () => {
    const result = contactSchema.safeParse({ ...VALID_CONTACT, email: 'pas-un-email' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Adresse e-mail invalide (ex. nom@domaine.fr).');
  });

  it('accepte un téléphone de exactement 10 chiffres', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '0612345678' }).success).toBe(true);
  });

  it('refuse un téléphone avec des espaces ou des séparateurs', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '06 12 34 56 78' }).success).toBe(false);
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '06.12.34.56.78' }).success).toBe(false);
  });

  it('refuse un téléphone avec des lettres', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '06abc34567' }).success).toBe(false);
  });

  it('refuse un téléphone de moins ou plus de 10 chiffres', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '123456789' }).success).toBe(false);
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '06123456789' }).success).toBe(false);
  });

  it('refuse un e-mail sans domaine ou sans extension valide', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, email: 'jeanne@domaine' }).success).toBe(false);
    expect(contactSchema.safeParse({ ...VALID_CONTACT, email: 'jeanne@domaine.f' }).success).toBe(false);
    expect(contactSchema.safeParse({ ...VALID_CONTACT, email: 'jeanne@@domaine.fr' }).success).toBe(false);
    expect(contactSchema.safeParse({ ...VALID_CONTACT, email: 'jeanne domaine@exemple.fr' }).success).toBe(false);
  });

  it('accepte un e-mail au format standard', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, email: 'jeanne.dupont@mail.exemple.fr' }).success).toBe(true);
  });

  it('accepte un téléphone vide (champ facultatif)', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, phone: '' }).success).toBe(true);
  });

  it('refuse un objet hors liste', () => {
    expect(contactSchema.safeParse({ ...VALID_CONTACT, subject: 'inconnu' }).success).toBe(false);
  });

  it('refuse un message trop court', () => {
    const result = contactSchema.safeParse({ ...VALID_CONTACT, message: 'Court' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Votre message doit contenir au moins 10 caractères.');
  });

  it('refuse un message trop long', () => {
    const result = contactSchema.safeParse({ ...VALID_CONTACT, message: 'a'.repeat(2001) });
    expect(result.success).toBe(false);
  });

  it('refuse l\u2019envoi sans consentement', () => {
    const result = contactSchema.safeParse({ ...VALID_CONTACT, consent: false });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/Vous devez accepter/);
  });
});

describe('membershipSchema', () => {
  it('accepte une demande complète et valide', () => {
    expect(membershipSchema.safeParse(VALID_MEMBERSHIP).success).toBe(true);
  });

  it('exige une adresse postale', () => {
    const result = membershipSchema.safeParse({ ...VALID_MEMBERSHIP, address: '' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('L\u2019adresse postale est obligatoire.');
  });

  it('exige un téléphone (contrairement au formulaire de contact)', () => {
    const result = membershipSchema.safeParse({ ...VALID_MEMBERSHIP, phone: '' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Le numéro de téléphone est obligatoire.');
  });

  it('refuse un téléphone qui ne fait pas 10 chiffres', () => {
    expect(membershipSchema.safeParse({ ...VALID_MEMBERSHIP, phone: '12' }).success).toBe(false);
    expect(membershipSchema.safeParse({ ...VALID_MEMBERSHIP, phone: '06 12 34 56 78' }).success).toBe(false);
  });

  it('accepte un téléphone de 10 chiffres', () => {
    expect(membershipSchema.safeParse({ ...VALID_MEMBERSHIP, phone: '0612345678' }).success).toBe(true);
  });

  it('refuse une adresse e-mail invalide', () => {
    expect(membershipSchema.safeParse({ ...VALID_MEMBERSHIP, email: 'x@' }).success).toBe(false);
  });

  it('refuse l\u2019envoi sans consentement', () => {
    expect(membershipSchema.safeParse({ ...VALID_MEMBERSHIP, consent: false }).success).toBe(false);
  });
});
