import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { ASSOCIATION_INFO } from '@/data/association';

export function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  // Rediriger si déjà authentifié
  if (isAuthenticated) {
    navigate('/admin/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulation d'un délai pour éviter le brute-force basique
    setTimeout(() => {
      const success = login(password);
      setIsLoading(false);

      if (success) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError('Mot de passe incorrect. Veuillez réessayer.');
        setPassword('');
      }
    }, 400);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-xl shadow-md border border-gray-200 p-8">
        {/* En-tête */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 mb-4">
            <Lock size={28} className="text-amber-700" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{ASSOCIATION_INFO.name}</h1>
          <p className="text-sm text-gray-500 mt-1">Interface d'administration</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700 mb-1">
              Mot de passe administrateur
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                         focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500
                         disabled:opacity-50"
              placeholder="••••••••"
              disabled={isLoading}
              aria-describedby={error ? 'login-error' : undefined}
            />
          </div>

          {/* Message d'erreur */}
          {error && (
            <div
              id="login-error"
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
            >
              <AlertCircle size={16} aria-hidden="true" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || password.length === 0}
            className="w-full btn-primary justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Vérification…' : 'Se connecter'}
          </button>
        </form>

        {/* Avertissement de sécurité */}
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs text-amber-800 text-center leading-relaxed">
            ⚠️ Authentification temporaire (Phase 1).{' '}
            <strong>Ne pas utiliser en production</strong> avec des données sensibles.
          </p>
        </div>
      </div>

      {/* Lien retour */}
      <a href="/" className="mt-6 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        ← Retour au site
      </a>
    </div>
  );
}
