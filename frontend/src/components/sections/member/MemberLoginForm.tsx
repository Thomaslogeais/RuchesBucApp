import { useId, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface MemberLoginFormProps {
  onSubmit: (password: string) => Promise<boolean>;
  error: string | null;
}

/**
 * Formulaire de connexion à l'espace adhérents.
 * Le mot de passe n'est conservé que le temps de la saisie, puis effacé après l'envoi.
 */
export function MemberLoginForm({ onSubmit, error }: MemberLoginFormProps) {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || password.length === 0) return;
    setSubmitting(true);
    const ok = await onSubmit(password);
    setSubmitting(false);
    if (ok) {
      setPassword('');
    }
  };

  return (
    <form onSubmit={(event) => { void handleSubmit(event); }} noValidate className="space-y-6" aria-busy={submitting}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          Mot de passe de l&apos;espace adhérents
        </label>
        <div className="relative">
          <Lock size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            id={inputId}
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={256}
            disabled={submitting}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="w-full rounded-xl2 border border-ink/15 bg-white py-3 pl-11 pr-12 text-base text-ink focus:border-honey-500 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey-600 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => {
              setVisible((value) => !value);
            }}
            aria-pressed={visible}
            aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-pill p-2 text-ink-soft transition-colors duration-250 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey-600"
          >
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {error && (
        <p id={errorId} role="alert" className="rounded-xl2 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || password.length === 0}
        className="inline-flex w-full items-center justify-center gap-2 rounded-pill bg-honey-500 px-8 py-3 text-sm font-medium text-white shadow-subtle transition-colors duration-250 hover:bg-honey-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey-600"
      >
        {submitting ? 'Vérification…' : 'Se connecter'}
      </button>
    </form>
  );
}
