import { z } from 'zod';

/** Objets proposés dans le formulaire de contact */
export const CONTACT_SUBJECTS = [
  { value: 'adhesion', label: 'Devenir adhérent' },
  { value: 'information', label: 'Demande d\u2019information' },
  { value: 'formation', label: 'Formations et activités' },
  { value: 'partenariat', label: 'Partenariat' },
  { value: 'autre', label: 'Autre' },
] as const;

const SUBJECT_VALUES = CONTACT_SUBJECTS.map((subject) => subject.value) as [
  (typeof CONTACT_SUBJECTS)[number]['value'],
  ...(typeof CONTACT_SUBJECTS)[number]['value'][],
];

/** Téléphone : exactement 10 chiffres, aucune lettre ni séparateur */
const PHONE_REGEX = /^\d{10}$/;

/** E-mail : partie locale, un seul @, domaine avec au moins un point et une extension de 2 lettres ou plus */
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export const contactSchema = z.object({
  lastName: z.string().trim().min(1, 'Le nom est obligatoire.').max(80, 'Le nom est trop long.'),
  firstName: z.string().trim().min(1, 'Le prénom est obligatoire.').max(80, 'Le prénom est trop long.'),
  email: z
    .string()
    .trim()
    .min(1, 'L\u2019adresse e-mail est obligatoire.')
    .max(254, 'Adresse e-mail trop longue.')
    .regex(EMAIL_REGEX, 'Adresse e-mail invalide (ex. nom@domaine.fr).'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || PHONE_REGEX.test(value),
      'Le numéro doit comporter exactement 10 chiffres, sans lettres ni espaces (ex. 0612345678).',
    ),
  subject: z.enum(SUBJECT_VALUES, { error: 'Veuillez choisir un objet.' }),
  message: z
    .string()
    .trim()
    .min(10, 'Votre message doit contenir au moins 10 caractères.')
    .max(2000, 'Votre message ne doit pas dépasser 2000 caractères.'),
  consent: z.boolean().refine((accepted) => accepted, {
    error: 'Vous devez accepter le traitement de vos données pour envoyer le message.',
  }),
});

/** Valeurs du formulaire, identiques avant et après validation (consent : boolean) */
export type ContactFormValues = z.infer<typeof contactSchema>;

/** Valeurs validées, transmises au service */
export type ContactSubmission = ContactFormValues;
