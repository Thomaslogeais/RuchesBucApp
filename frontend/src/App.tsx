import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// Layout
import { MainLayout } from '@/components/layout/MainLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';

// Guard admin
import { ProtectedRoute } from '@/features/admin/components/ProtectedRoute';

// Pages publiques
import { HomePage } from '@/pages/HomePage';
import { AssociationPage } from '@/pages/AssociationPage';
import { ActivitesPage } from '@/pages/ActivitesPage';
import { RessourcesPage } from '@/pages/RessourcesPage';
import { RecipeDetailPage } from '@/pages/RecipeDetailPage';
import { GalleryAlbumPage } from '@/pages/GalleryAlbumPage';
import { GaleriePage } from '@/pages/GaleriePage';
import { NousRejoindre } from '@/pages/NousRejoindre';
import { ContactPage } from '@/pages/ContactPage';
import { AdherentsPage } from '@/pages/AdherentsPage';
import { MemberSpacePage } from '@/pages/MemberSpacePage';
import { MemberLayout } from '@/components/layout/MemberLayout';
import { MentionsLegalesPage } from '@/pages/MentionsLegalesPage';
import { PolitiqueConfidentialitePage } from '@/pages/PolitiqueConfidentialitePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Page dev-only (design system)
import { DesignSystemPage } from '@/pages/dev/DesignSystemPage';

// Pages admin
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminActualitesPage } from '@/pages/admin/AdminActualitesPage';
import { AdminEvenementsPage } from '@/pages/admin/AdminEvenementsPage';
import { AdminGaleriePage } from '@/pages/admin/AdminGaleriePage';
import { AdminDocumentsPage } from '@/pages/admin/AdminDocumentsPage';
import { AdminBureauPage } from '@/pages/admin/AdminBureauPage';

const router = createBrowserRouter([
  // ─── Routes publiques ──────────────────────────────────────────────────────
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'association', element: <AssociationPage /> },
      { path: 'activites', element: <ActivitesPage /> },
      { path: 'ressources', element: <RessourcesPage /> },
      { path: 'ressources/recettes/:id', element: <RecipeDetailPage /> },
      { path: 'galerie', element: <GaleriePage /> },
      { path: 'galerie/:albumId', element: <GalleryAlbumPage /> },
      { path: 'nous-rejoindre', element: <NousRejoindre /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'adherents', element: <AdherentsPage /> },
      { path: 'mentions-legales', element: <MentionsLegalesPage /> },
      { path: 'politique-de-confidentialite', element: <PolitiqueConfidentialitePage /> },
      // Page de démonstration du design system — uniquement montée en développement
      ...(import.meta.env.DEV ? [{ path: 'design-system', element: <DesignSystemPage /> }] : []),
      { path: '*', element: <NotFoundPage /> },
    ],
  },

  // ─── Espace adhérents (layout dédié, sans navigation publique) ──────────────
  {
    path: '/adherents/espace',
    element: <MemberLayout />,
    children: [{ index: true, element: <MemberSpacePage /> }],
  },

  // ─── Page de connexion admin (hors layout principal) ───────────────────────
  {
    path: '/admin',
    element: <AdminLoginPage />,
  },

  // ─── Routes admin protégées ────────────────────────────────────────────────
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: 'dashboard', element: <AdminDashboard /> },
          { path: 'actualites', element: <AdminActualitesPage /> },
          { path: 'evenements', element: <AdminEvenementsPage /> },
          { path: 'galerie', element: <AdminGaleriePage /> },
          { path: 'documents', element: <AdminDocumentsPage /> },
          { path: 'bureau', element: <AdminBureauPage /> },
        ],
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
