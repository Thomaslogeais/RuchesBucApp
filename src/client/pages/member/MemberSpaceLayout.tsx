import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMemberSession } from '@/hooks/useMemberSession';
import { Container } from '@/components/ui/Container';
import { LoadingState } from '@/components/ui/LoadingState';
import { cn } from '@/utils/cn';

/** Pages de l'espace adhérents, dans l'ordre du menu (la première est la page d'arrivée). */
export const MEMBER_PAGES = [
  { path: 'activites', label: 'Activités' },
  { path: 'actualites', label: 'Actualités' },
  { path: 'ressources', label: 'Ressources' },
  { path: 'galerie', label: 'Galerie' },
  { path: 'idees', label: 'Boîte à idées' },
] as const;

/**
 * Cadre commun de l'espace adhérents : vérification de la session, titre, déconnexion et menu des pages.
 * Garde d'expérience uniquement : le serveur refuse toute donnée privée sans session.
 */
export function MemberSpaceLayout() {
  usePageMeta({ title: 'Espace adhérents', description: 'Contenus réservés aux adhérents.' });
  const navigate = useNavigate();
  const { session, isLoading, logout } = useMemberSession();

  if (isLoading) return <LoadingState label="Vérification de votre session…" />;
  if (!session?.authenticated) return <Navigate to="/adherents" replace />;

  const handleLogout = async () => {
    await logout();
    navigate('/adherents', { replace: true });
  };

  return (
    <>
      <Container className="pt-14 sm:pt-20">
        <header>
          <p className="eyebrow mb-3">Réservé aux adhérents</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="page-title">Votre espace</h1>
            <button
              type="button"
              onClick={() => {
                void handleLogout();
              }}
              className="text-sm text-ink-muted underline hover:text-ink"
            >
              Se déconnecter
            </button>
          </div>
          <nav aria-label="Pages de l’espace adhérents" className="mt-8 flex flex-wrap gap-2 border-b border-ink/10 pb-6">
            {MEMBER_PAGES.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  cn(
                    'rounded-pill border px-4 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'border-forest-500 bg-forest-500 text-white'
                      : 'border-ink/15 bg-white text-ink-muted hover:border-honey-400 hover:text-ink',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </header>
      </Container>
      <Outlet />
    </>
  );
}
