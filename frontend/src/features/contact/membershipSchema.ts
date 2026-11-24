import { z } from 'zod';
import { contactSchema } from './contactSchema';

/**
 * Formulaire de demande d'adhésion : nom, prénom, adresse, e-mail, téléphone, message.
 * Une demande n'implique jamais une acceptation automatique : elle est étudiée par le bureau.
 */
export const membershipSchema = z.object({
  lastName: contactSchema.shape.lastName,
  firstName: contactSchema.shape.firstName,
  address: z.string().trim().min(5, 'L\u2019adresse postale est obligatoire.').max(200, 'Adresse trop longue.'),
  email: contactSchema.shape.email,
  phone: z
    .string()
    .trim()
    .min(1, 'Le numéro de téléphone est obligatoire.')
    .pipe(contactSchema.shape.phone),
  message: z
    .string()
    .trim()
    .min(10, 'Votre message doit contenir au moins 10 caractères.')
    .max(2000, 'Votre message ne doit pas dépasser 2000 caractères.'),
  consent: contactSchema.shape.consent,
});

/** Valeurs du formulaire, identiques avant et après validation */
export type MembershipFormValues = z.infer<typeof membershipSchema>;

/** Valeurs validées, transmises au service */
export type MembershipSubmission = MembershipFormValues;
