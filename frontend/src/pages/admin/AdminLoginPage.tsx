import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { loginAdmin, getAdminSession } from '@/services/adminService';
import { useEffect } from 'react';

/** Connexion administrateur : le mot de passe est envoyé au serveur, jamais stocké ici. */
export function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    getAdminSession()
      .then((state) => { setAuthenticated(state.authenticated); })
      .catch(() => { setAuthenticated(false); });
  }, []);

  if (authenticated) return <Navigate to="/admin/documents" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const state = await loginAdmin(password);
      setPassword('');
      setAuthenticated(state.authenticated);
    } catch {
      setError('Mot de passe incorrect ou accès temporairement bloqué.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-100 px-4">
      <form onSubmit={(event) => { void handleSubmit(event); }} className="w-full max-w-sm space-y-6 rounded-xl2 border border-ink/10 bg-white p-8">
        <div className="flex items-center gap-3">
          <Lock size={20} className="text-honey-600" aria-hidden="true" />
          <h1 className="font-display text-2xl text-ink">Administration</h1>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          Mot de passe administrateur
          <input
            type="password"
            value={password}
            onChange={(event) => { setPassword(event.target.value); }}
            autoComplete="current-password"
            required
            className="rounded-xl2 border border-ink/15 px-4 py-3 text-base font-normal"
          />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting || password.length === 0}
          className="w-full rounded-pill bg-honey-500 px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
        >
          {submitting ? 'Vérification…' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}
