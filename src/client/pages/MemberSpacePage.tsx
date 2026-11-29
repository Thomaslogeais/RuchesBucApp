import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FileText, Download } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMemberSession } from '@/hooks/useMemberSession';
import { Container } from '@/components/ui/Container';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { listMemberDocuments, memberDocumentUrl, type MemberDocument } from '@/services/memberService';
import { ApiClientError } from '@/services/api';

const SECTIONS: { id: string; title: string; description: string; categories: string[] }[] = [
  { id: 'actualites', title: 'Actualités internes', description: 'Informations réservées aux membres.', categories: [] },
  { id: 'supports', title: 'Supports de formation', description: 'Supports utilisés lors des cours et séances au rucher.', categories: ['formation', 'documentation'] },
  { id: 'comptes-rendus', title: 'Comptes rendus', description: 'Assemblées générales et réunions.', categories: ['compte-rendu'] },
  { id: 'administratif', title: 'Documents administratifs', description: 'Statuts, règlement intérieur et pièces de l\u2019association.', categories: ['administratif', 'reglement'] },
  { id: 'ressources', title: 'Ressources privées', description: 'Autres documents réservés aux adhérents.', categories: ['guides', 'livres', 'liens', 'videos'] },
];

/**
 * Espace adhérents : contenus réservés. Le serveur refuse tout accès sans session ;
 * cette page ne fait que présenter les données qu'il renvoie.
 */
export function MemberSpacePage() {
  usePageMeta({ title: 'Espace adhérents', description: 'Contenus réservés aux adhérents.' });
  const navigate = useNavigate();
  const { session, isLoading: sessionLoading, logout } = useMemberSession();
  const [documents, setDocuments] = useState<MemberDocument[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);

  const loadDocuments = useCallback(async (signal?: AbortSignal) => {
    setDocsLoading(true);
    setDocsError(null);
    try {
      setDocuments(await listMemberDocuments(signal));
    } catch (error) {
      if (signal?.aborted) return;
      if (error instanceof ApiClientError && error.status === 401) {
        // Session expirée : retour à la connexion, sans message d'erreur technique
        navigate('/adherents', { replace: true });
        return;
      }
      setDocsError('Impossible de charger les documents. Réessayez plus tard.');
    } finally {
      if (!signal?.aborted) setDocsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!session?.authenticated) return;
    const controller = new AbortController();
    void loadDocuments(controller.signal);
    return () => {
      controller.abort();
    };
  }, [session?.authenticated, loadDocuments]);

  if (sessionLoading) return <LoadingState label="Vérification de votre session…" />;
  // Garde d'expérience uniquement : le serveur reste la seule protection réelle
  if (!session?.authenticated) return <Navigate to="/adherents" replace />;

  const handleLogout = async () => {
    await logout();
    navigate('/adherents', { replace: true });
  };


  return (
    <Container className="space-y-14 py-14 sm:py-20">
      <header>
        <p className="eyebrow mb-3">Réservé aux adhérents</p>
        <h1 className="page-title">Votre espace</h1>
        <button type="button" onClick={() => { void handleLogout(); }} className="mt-4 text-sm text-ink-muted underline hover:text-ink">
          Se déconnecter
        </button>
      </header>

      {docsLoading && <LoadingState label="Chargement des documents…" />}
      {docsError && <ErrorState description={docsError} onRetry={() => { void loadDocuments(); }} />}

      {!docsLoading && !docsError && SECTIONS.map((section) => {
        const items = documents.filter((doc) => section.categories.includes(doc.category));
        return (
          <section key={section.id} aria-labelledby={`${section.id}-heading`} className="border-t border-ink/10 pt-8">
            <h2 id={`${section.id}-heading`} className="font-display text-2xl text-ink">{section.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">{section.description}</p>
            {section.id === 'actualites' ? (
              <div className="mt-6">
                <EmptyState title="Aucune actualité interne pour le moment" description="Les informations du bureau apparaîtront ici." />
              </div>
            ) : items.length === 0 ? (
              <div className="mt-6">
                <EmptyState title="Aucun document dans cette rubrique" />
              </div>
            ) : (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {items.map((doc) => (
                  <li key={doc.id} className="flex items-start gap-4 rounded-xl2 border border-ink/10 bg-white p-5">
                    <FileText size={22} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                    <div className="flex-1">
                      <p className="font-medium text-ink">{doc.title}</p>
                      {doc.description && <p className="mt-1 text-sm text-ink-muted">{doc.description}</p>}
                      {doc.is_available ? (
                        <a href={memberDocumentUrl(String(doc.id))} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-honey-600 hover:text-honey-700">
                          <Download size={14} aria-hidden="true" />
                          Télécharger
                        </a>
                      ) : (
                        <p className="mt-3 text-xs text-ink-soft">Document en attente de migration</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </Container>
  );
}
