import { Download, ExternalLink, FileText, Link2, PlayCircle } from 'lucide-react';
import { MobileSection } from '@/components/ui/MobileSection';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { MEMBER_SECTIONS } from '@/data/member-sections';
import { listMemberDocuments, memberCoverUrl, memberDocumentUrl, type MemberDocument } from '@/services/memberService';
import { useMemberList } from './useMemberList';

/** Regroupe par saison en gardant l'ordre du serveur (saison la plus récente d'abord). */
function groupBySeason(documents: MemberDocument[]): [string, MemberDocument[]][] {
  const groups = new Map<string, MemberDocument[]>();
  for (const doc of documents) {
    const key = doc.season ?? '';
    groups.set(key, [...(groups.get(key) ?? []), doc]);
  }
  return [...groups];
}

/** Documents et liens réservés aux adhérents, rangés par rubrique puis par saison. */
export function MemberResourcesPage() {
  const { items: documents, loading, error, retry } = useMemberList(listMemberDocuments);
  return (
    <Container className="py-10 sm:py-14">
      {loading && <LoadingState label="Chargement des ressources…" />}
      {error && <ErrorState description={error} onRetry={retry} />}
      {!loading && !error && (
        <div className="sm:space-y-14">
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
