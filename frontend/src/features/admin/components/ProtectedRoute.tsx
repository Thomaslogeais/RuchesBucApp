import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '@/hooks/useAdminAuth';

/**
 * Protège les routes admin.
 * Redirige vers /admin (login) si l'utilisateur n'est pas authentifié.
 *
 * ⚠️ PHASE 1 : Protection côté client uniquement via sessionStorage.
 * À remplacer par une vérification de token JWT côté serveur en phase 2.
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useAdminAuth();

  if (!isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}
