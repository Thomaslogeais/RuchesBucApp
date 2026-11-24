import type { ChangeEvent } from 'react';

/**
 * Nettoie une saisie numérique : seuls les chiffres sont conservés, limités à 10 caractères.
 * Fonction pure, testable indépendamment du formulaire.
 */
export function keepDigitsOnly(value: string): string {
  return value.replace(/\D/g, '').slice(0, 10);
}

/**
 * Gestionnaire onChange pour un champ téléphone : remplace la valeur par sa version numérique.
 * À passer à register() via l'option onChange, pour nettoyer la saisie à chaque frappe.
 */
export function handleDigitsChange(event: ChangeEvent<HTMLInputElement>): void {
  event.target.value = keepDigitsOnly(event.target.value);
}
