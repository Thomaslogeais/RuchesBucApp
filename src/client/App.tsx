import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// Layout
import { MainLayout } from '@/components/layout/MainLayout';

// Pages publiques
import { HomePage } from '@/pages/HomePage';
import { AssociationPage } from '@/pages/AssociationPage';
import { ActivitesPage } from '@/pages/ActivitesPage';
import { RessourcesPage } from '@/pages/RessourcesPage';
import { RecipeDetailPage } from '@/pages/RecipeDetailPage';
import { GaleriePage } from '@/pages/GaleriePage';
import { GalleryAlbumPage } from '@/pages/GalleryAlbumPage';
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

// Pages admin (connexion serveur, aucun mot de passe dans le frontend)
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminContentPage } from '@/pages/admin/AdminContentPage';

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

  // ─── Administration : la protection réelle est côté serveur (cookie + CSRF) ───
  { path: '/admin/documents', element: <AdminContentPage /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
