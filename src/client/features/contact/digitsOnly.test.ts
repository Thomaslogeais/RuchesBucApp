import { describe, it, expect } from 'vitest';
import { keepDigitsOnly } from './digitsOnly';

describe('keepDigitsOnly', () => {
  it('supprime les lettres et les espaces', () => {
    expect(keepDigitsOnly('06 ab 12')).toBe('0612');
  });

  it('limite la saisie à 10 chiffres', () => {
    expect(keepDigitsOnly('061234567890123')).toBe('0612345678');
  });

  it('conserve un numéro déjà valide', () => {
    expect(keepDigitsOnly('0612345678')).toBe('0612345678');
  });
});
