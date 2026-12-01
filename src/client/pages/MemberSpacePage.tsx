import { MobileSection } from '@/components/ui/MobileSection';
import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Download, ExternalLink, FileText, Link2, PlayCircle } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMemberSession } from '@/hooks/useMemberSession';
import { Container } from '@/components/ui/Container';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { MEMBER_SECTIONS } from '@/data/member-sections';
import { formatDateFr } from '@/features/activities/eventUtils';
import {
  listMemberDocuments,
  listMemberNews,
  memberCoverUrl,
  memberDocumentUrl,
  memberNewsPhotoUrl,
  type MemberDocument,
  type MemberNews,
} from '@/services/memberService';
import { ApiClientError } from '@/services/api';

/** Regroupe par saison en gardant l'ordre du serveur (saison la plus récente d'abord). */
function groupBySeason(documents: MemberDocument[]): [string, MemberDocument[]][] {
  const groups = new Map<string, MemberDocument[]>();
  for (const doc of documents) {
    const key = doc.season ?? '';
    groups.set(key, [...(groups.get(key) ?? []), doc]);
  }
  return [...groups];
}

/**
 * Espace adhérents : contenus réservés. Le serveur refuse tout accès sans session ;
 * cette page ne fait que présenter les données qu'il renvoie.
 */
export function MemberSpacePage() {
  usePageMeta({ title: 'Espace adhérents', description: 'Contenus réservés aux adhérents.' });
  const navigate = useNavigate();
  const { session, isLoading: sessionLoading, logout } = useMemberSession();
  const [documents, setDocuments] = useState<MemberDocument[]>([]);
  const [news, setNews] = useState<MemberNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setLoadError(null);
      try {
        const [nextDocuments, nextNews] = await Promise.all([
          listMemberDocuments(signal),
          listMemberNews(signal),
        ]);
        setDocuments(nextDocuments);
        setNews(nextNews);
      } catch (error) {
        if (signal?.aborted) return;
        if (error instanceof ApiClientError && error.status === 401) {
          // Session expirée : retour à la connexion, sans message d'erreur technique
          navigate('/adherents', { replace: true });
          return;
        }
        setLoadError('Impossible de charger l’espace adhérents. Réessayez plus tard.');
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [navigate],
  );

  useEffect(() => {
    if (!session?.authenticated) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => {
      controller.abort();
    };
  }, [session?.authenticated, load]);

  if (sessionLoading) return <LoadingState label="Vérification de votre session…" />;
  // Garde d'expérience uniquement : le serveur reste la seule protection réelle
  if (!session?.authenticated) return <Navigate to="/adherents" replace />;

  const handleLogout = async () => {
    await logout();
    navigate('/adherents', { replace: true });
  };

  return (
    <Container className="space-y-8 py-14 sm:space-y-14 sm:py-20">
      <header>
        <p className="eyebrow mb-3">Réservé aux adhérents</p>
        <h1 className="page-title">Votre espace</h1>
        <button
          type="button"
          onClick={() => {
            void handleLogout();
          }}
          className="mt-4 text-sm text-ink-muted underline hover:text-ink"
        >
          Se déconnecter
        </button>
        <nav
          aria-label="Rubriques de l’espace adhérents"
          className="mt-8 hidden flex-wrap gap-2 sm:flex"
        >
          {[{ id: 'actualites', title: 'Actualités' }, ...MEMBER_SECTIONS].map(({ id, title }) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-pill border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink-muted hover:border-honey-400 hover:text-ink"
            >
              {title}
            </a>
          ))}
        </nav>
      </header>

      {loading && <LoadingState label="Chargement de l’espace adhérents…" />}
      {loadError && (
        <ErrorState
          description={loadError}
          onRetry={() => {
            void load();
          }}
        />
      )}

      {!loading && !loadError && (
        <div className="sm:space-y-14">
          <MobileSection inset title="Actualités">
            <section
              id="actualites"
              aria-labelledby="actualites-heading"
              className="border-t border-ink/10 pt-8"
            >
              <h2 id="actualites-heading" className="font-display text-2xl text-ink">
                Actualités
              </h2>
              {news.length === 0 ? (
                <div className="mt-6">
                  <EmptyState title="Aucune actualité pour le moment" />
                </div>
              ) : (
                <ul className="mt-6 space-y-4">
                  {news.map((item) => (
                    <li key={item.id} className="rounded-xl2 border border-ink/10 bg-white p-5">
                      <p className="text-xs text-ink-soft">{formatDateFr(item.news_date)}</p>
                      <h3 className="mt-1 font-display text-lg text-ink">{item.title}</h3>
                      {item.body && (
                        <p className="mt-2 whitespace-pre-line text-sm text-ink-muted">
                          {item.body}
                        </p>
                      )}
                      {item.photos.length > 0 && (
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          {item.photos.map((photo) => (
                            <a
                              key={photo.id}
                              href={memberNewsPhotoUrl(photo.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                src={memberNewsPhotoUrl(photo.id)}
                                alt={photo.alt}
                                width={photo.width}
                                height={photo.height}
                                loading="lazy"
                                className="aspect-[4/3] w-full rounded-xl2 bg-cream-200 object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </MobileSection>

          {MEMBER_SECTIONS.map((section) => {
            const items = documents.filter(
              (doc) => (doc.member_section ?? 'archives') === section.id,
            );
            return (
              <MobileSection inset key={section.id} title={section.title}>
                <section
                  id={section.id}
                  aria-labelledby={`${section.id}-heading`}
                  className="border-t border-ink/10 pt-8"
                >
                  <h2 id={`${section.id}-heading`} className="font-display text-2xl text-ink">
                    {section.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{section.description}</p>
                  {items.length === 0 && (
                    <div className="mt-6">
                      <EmptyState title="Aucun document dans cette rubrique" />
                    </div>
                  )}
                  {groupBySeason(items).map(([season, group]) => (
                    <MobileSection
                      inset
                      level={3}
                      key={season}
                      title={season ? `Saison ${season}` : 'Autres documents'}
                    >
                      <div className="mt-2 sm:mt-6">
                        {season && (
                          <h3 className="mb-3 hidden font-display text-lg text-ink sm:block">
                            Saison {season}
                          </h3>
                        )}
                        <ul className="grid gap-4 sm:grid-cols-2">
                          {group.map((doc) => (
                            <DocumentCard key={doc.id} doc={doc} />
                          ))}
                        </ul>
                      </div>
                    </MobileSection>
                  ))}
                </section>
              </MobileSection>
            );
          })}
        </div>
      )}
    </Container>
  );
}

function DocumentCard({ doc }: { doc: MemberDocument }) {
  const Icon = doc.type === 'video' ? PlayCircle : doc.type === 'external-link' ? Link2 : FileText;
  const actionClass =
    'mt-3 mr-4 inline-flex items-center gap-1.5 text-sm font-medium text-honey-700 hover:text-honey-800';
  return (
    <li className="flex items-start gap-4 rounded-xl2 border border-ink/10 bg-white p-5">
      {doc.has_cover ? (
        <img
          src={memberCoverUrl(doc.id)}
          alt=""
          loading="lazy"
          className="aspect-[4/3] w-24 shrink-0 rounded-lg bg-cream-200 object-contain sm:w-28"
        />
      ) : (
        <Icon size={22} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">{doc.title}</p>
        {doc.description && (
          <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{doc.description}</p>
        )}
        {doc.is_available && (
          <a href={memberDocumentUrl(String(doc.id))} className={actionClass}>
            <Download size={14} aria-hidden="true" />
            Télécharger{doc.file_size ? ` (${doc.file_size})` : ''}
            <span className="sr-only"> : {doc.title}</span>
          </a>
        )}
        {doc.external_url && (
          <a
            href={doc.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
          >
            <ExternalLink size={14} aria-hidden="true" />
            {doc.type === 'video' ? 'Voir la vidéo' : 'Ouvrir le lien'}
            <span className="sr-only"> : {doc.title} (nouvel onglet)</span>
          </a>
        )}
        {!doc.is_available && !doc.external_url && (
          <p className="mt-3 text-xs text-ink-soft">Document à venir</p>
        )}
      </div>
    </li>
  );
}
