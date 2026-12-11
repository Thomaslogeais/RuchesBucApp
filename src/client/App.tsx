import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';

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
import { SearchPage } from '@/pages/SearchPage';
import { AdherentsPage } from '@/pages/AdherentsPage';
import { MemberSpaceLayout } from '@/pages/member/MemberSpaceLayout';
import { MemberActivitiesPage } from '@/pages/member/MemberActivitiesPage';
import { MemberNewsPage } from '@/pages/member/MemberNewsPage';
import { MemberResourcesPage } from '@/pages/member/MemberResourcesPage';
import { MemberGalleryPage, MEMBER_GALLERY_PATH } from '@/pages/member/MemberGalleryPage';
import { MemberIdeasPage } from '@/pages/member/MemberIdeasPage';
import { memberGalleryService } from '@/services/galleryService';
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
      { path: 'recherche', element: <SearchPage /> },
      { path: 'adherents', element: <AdherentsPage /> },
      {
        path: 'adherents/espace',
        element: <MemberSpaceLayout />,
        children: [
          // Page d'arrivée : le planning
          { index: true, element: <Navigate to="activites" replace /> },
          { path: 'activites', element: <MemberActivitiesPage /> },
          { path: 'actualites', element: <MemberNewsPage /> },
          { path: 'ressources', element: <MemberResourcesPage /> },
          { path: 'galerie', element: <MemberGalleryPage /> },
          { path: 'idees', element: <MemberIdeasPage /> },
          {
            path: 'galerie/:albumId',
            element: <GalleryAlbumPage service={memberGalleryService} backPath={MEMBER_GALLERY_PATH} />,
          },
        ],
      },
      { path: 'mentions-legales', element: <MentionsLegalesPage /> },
      { path: 'politique-de-confidentialite', element: <PolitiqueConfidentialitePage /> },
      // Page de démonstration du design system — uniquement montée en développement
      ...(import.meta.env.DEV ? [{ path: 'design-system', element: <DesignSystemPage /> }] : []),
      { path: '*', element: <NotFoundPage /> },
    ],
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
