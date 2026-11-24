import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export type FormState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'mock' }
  | { kind: 'error'; message: string };

interface FormStatusProps {
  state: FormState;
}

/**
 * Message de statut du formulaire.
 * - 'success' n'est affiché que si le backend a confirmé l'envoi ;
 * - 'mock' indique explicitement qu'aucun e-mail n'a été envoyé (développement) ;
 * - 'error' explique l'échec sans supposer qu'il est définitif.
 */
export function FormStatus({ state }: FormStatusProps) {
  if (state.kind === 'idle' || state.kind === 'submitting') return null;

  if (state.kind === 'success') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl2 border border-forest-200 bg-forest-50 p-4 text-sm text-forest-600">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>Votre message a bien été transmis à l&apos;association. Nous vous répondrons dès que possible.</p>
      </div>
    );
  }

  if (state.kind === 'mock') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl2 border border-honey-200 bg-honey-50 p-4 text-sm text-ink-muted">
        <Info size={18} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-ink">Mode démonstration.</strong> Le service d&apos;envoi n&apos;est pas
          encore connecté : aucun e-mail n&apos;a été envoyé à l&apos;association.
        </p>
      </div>
    );
  }

  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl2 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p>{state.message}</p>
    </div>
  );
}
