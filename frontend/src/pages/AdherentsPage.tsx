import { Navigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMemberSession } from '@/hooks/useMemberSession';
import { Container } from '@/components/ui/Container';
import { LoadingState } from '@/components/ui/LoadingState';
import { MemberLoginForm } from '@/components/sections/member/MemberLoginForm';
import { ASSOCIATION_INFO } from '@/data/association';

/**
 * Page de connexion. Si une session est déjà reconnue, on redirige vers l'espace.
 * La redirection est une commodité : le serveur contrôle l'accès à chaque requête.
 */
export function AdherentsPage() {
  usePageMeta({ title: 'Espace adhérents', description: 'Connexion réservée aux adhérents.' });
  const { session, isLoading, error, login } = useMemberSession();

  if (isLoading) return <LoadingState label="Vérification de votre session…" />;
  if (session?.authenticated) return <Navigate to="/adherents/espace" replace />;

  return (
    <section className="bg-cream-100 py-16 sm:py-24">
      <Container size="narrow">
        <div className="mx-auto max-w-md rounded-xl2 border border-ink/10 bg-white p-8 shadow-subtle sm:p-10">
          <div className="mb-8 flex flex-col items-center text-center">
            <span
              className="mb-5 flex h-14 w-14 items-center justify-center border-[1.5px] border-honey-500 text-honey-600"
              style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
              aria-hidden="true"
            >
              <Lock size={22} />
            </span>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">{ASSOCIATION_INFO.name}</p>
            <h1 className="page-title mt-2 text-3xl">Espace adhérents</h1>
            <p className="mt-3 text-sm text-ink-muted">
              Saisissez le mot de passe communiqué par le bureau de l&apos;association.
            </p>
          </div>

          <MemberLoginForm onSubmit={login} error={error} />

          <p className="mt-8 text-center text-sm">
            <a href="/" className="underline text-ink-muted hover:text-ink">Retour à l&apos;accueil</a>
          </p>
        </div>
      </Container>
    </section>
  );
}
