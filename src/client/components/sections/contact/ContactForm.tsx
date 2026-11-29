import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { contactSchema, CONTACT_SUBJECTS, type ContactFormValues, type ContactSubmission } from '@/features/contact/contactSchema';
import { contactService } from '@/services/contactService';
import { handleDigitsChange } from '@/features/contact/digitsOnly';
import { FormField } from './FormField';
import { FormStatus, type FormState } from './FormStatus';

const INPUT_CLASS =
  'w-full rounded-xl2 border border-ink/15 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-soft focus:border-honey-500 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey-600 disabled:opacity-60';

const DEFAULT_VALUES: ContactFormValues = {
  lastName: '',
  firstName: '',
  email: '',
  phone: '',
  subject: 'information',
  message: '',
  consent: false,
};

/**
 * Formulaire de contact. Protection contre les soumissions multiples :
 * - le bouton et les champs sont désactivés pendant l'envoi ;
 * - une garde (ref) bloque tout second appel, même avant le rendu de l'état.
 */
export function ContactForm() {
  const [formState, setFormState] = useState<FormState>({ kind: 'idle' });
  const submittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = async (values: ContactSubmission) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setFormState({ kind: 'submitting' });

    try {
      const outcome = await contactService.sendContact(values);
      if (outcome.status === 'sent') {
        setFormState({ kind: 'success' });
        reset(DEFAULT_VALUES);
      } else {
        setFormState({ kind: 'mock' });
      }
    } catch {
      setFormState({
        kind: 'error',
        message:
          'Votre message n\u2019a pas pu être envoyé. Réessayez plus tard, ou écrivez directement à ruchesdebuc@gmail.com.',
      });
    } finally {
      submittingRef.current = false;
    }
  };

  const busy = isSubmitting || formState.kind === 'submitting';


  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
      className="space-y-6 rounded-xl2 border border-ink/10 bg-white p-6 sm:p-10"
      aria-busy={busy}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Nom" error={errors.lastName?.message} required>
          {({ id, describedBy, invalid }) => (
            <input id={id} type="text" autoComplete="family-name" className={INPUT_CLASS} aria-describedby={describedBy} aria-invalid={invalid} disabled={busy} {...register('lastName')} />
          )}
        </FormField>
        <FormField label="Prénom" error={errors.firstName?.message} required>
          {({ id, describedBy, invalid }) => (
            <input id={id} type="text" autoComplete="given-name" className={INPUT_CLASS} aria-describedby={describedBy} aria-invalid={invalid} disabled={busy} {...register('firstName')} />
          )}
        </FormField>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Adresse e-mail" error={errors.email?.message} required>
          {({ id, describedBy, invalid }) => (
            <input id={id} type="email" autoComplete="email" className={INPUT_CLASS} aria-describedby={describedBy} aria-invalid={invalid} disabled={busy} {...register('email')} />
          )}
        </FormField>
        <FormField label="Téléphone" error={errors.phone?.message} hint="Facultatif : 10 chiffres, sans espaces">
          {({ id, describedBy, invalid }) => (
            <input id={id} type="tel" inputMode="numeric" maxLength={10} autoComplete="tel" className={INPUT_CLASS} aria-describedby={describedBy} aria-invalid={invalid} disabled={busy} {...register('phone', { onChange: handleDigitsChange })} />
          )}
        </FormField>
      </div>

      <FormField label="Objet" error={errors.subject?.message} required>
        {({ id, describedBy, invalid }) => (
          <select id={id} className={INPUT_CLASS} aria-describedby={describedBy} aria-invalid={invalid} disabled={busy} {...register('subject')}>
            {CONTACT_SUBJECTS.map((subject) => (
              <option key={subject.value} value={subject.value}>
                {subject.label}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <FormField label="Message" error={errors.message?.message} required hint="Au moins 10 caractères.">
        {({ id, describedBy, invalid }) => (
          <textarea id={id} rows={6} className={INPUT_CLASS} aria-describedby={describedBy} aria-invalid={invalid} disabled={busy} {...register('message')} />
        )}
      </FormField>

      <div className="space-y-2">
        <label className="flex items-start gap-3 text-sm text-ink-muted">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-honey-500" disabled={busy} aria-describedby="consent-info" aria-invalid={Boolean(errors.consent)} {...register('consent')} />
          <span>J&apos;accepte que l&apos;association utilise mes données pour répondre à ma demande.</span>
        </label>
        <p id="consent-info" className="text-xs text-ink-soft">
          Données utilisées uniquement pour répondre à votre message. Pour leur suppression, écrivez à
          ruchesdebuc@gmail.com. Voir la{' '}
          <a href="/politique-de-confidentialite" className="underline hover:text-ink">
            politique de confidentialité
          </a>
          .
        </p>
        {errors.consent && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {errors.consent.message}
          </p>
        )}
      </div>

      <FormStatus state={formState} />

      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-pill bg-honey-500 px-8 py-3 text-sm font-medium text-white shadow-subtle transition-colors duration-250 hover:bg-honey-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey-600"
      >
        <Send size={16} aria-hidden="true" />
        {busy ? 'Envoi en cours…' : 'Envoyer le message'}
      </button>
    </form>
  );
}
