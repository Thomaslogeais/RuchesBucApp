import { Download, ExternalLink, FileText, BookOpen, PlayCircle, Link2, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDateFr } from '@/features/activities/eventUtils';
import type { Resource, ResourceType } from '@/types/resources';

const TYPE_LABELS: Record<ResourceType, string> = {
  pdf: 'Document PDF',
  book: 'Livre',
  recipe: 'Recette',
  video: 'Vidéo / replay',
  'external-link': 'Lien externe',
};

const TYPE_ICONS: Record<ResourceType, ReactNode> = {
  pdf: <FileText size={22} aria-hidden="true" />,
  book: <BookOpen size={22} aria-hidden="true" />,
  recipe: <BookOpen size={22} aria-hidden="true" />,
  video: <PlayCircle size={22} aria-hidden="true" />,
  'external-link': <Link2 size={22} aria-hidden="true" />,
};

interface ResourceCardProps {
  resource: Resource;
}

/**
 * Carte d'une ressource. Les actions dépendent de l'état réel :
 * - document 'available' → bouton de téléchargement ;
 * - lien externe 'available' → lien qui s'ouvre dans un nouvel onglet ;
 * - sinon → mention « en attente de migration », sans bouton.
 */
export function ResourceCard({ resource }: ResourceCardProps) {
  const isPending = resource.availability === 'pending';

  return (
    <Card hoverable className="flex h-full flex-col gap-4 border-ink/10">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-honey-300 text-honey-600">
          {TYPE_ICONS[resource.type]}
        </span>
        <Badge variant={isPending ? 'neutral' : 'honey'}>{TYPE_LABELS[resource.type]}</Badge>
      </div>

      <div className="flex-1">
        <h3 className="font-display text-lg leading-snug text-ink">{resource.title}</h3>
        {resource.creator && <p className="mt-1 text-sm text-ink-muted">{resource.creator}</p>}
        {resource.description && (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{resource.description}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-soft">
        {resource.date && <span>{formatDateFr(resource.date)}</span>}
        {resource.fileSize && <span>{resource.fileSize}</span>}
      </div>

      <ResourceAction resource={resource} isPending={isPending} />
    </Card>
  );
}

function ResourceAction({ resource, isPending }: { resource: Resource; isPending: boolean }) {
  if (isPending) {
    return (
      <p className="flex items-center gap-2 rounded-pill bg-cream-200 px-3 py-2 text-xs text-ink-soft">
        <Clock size={14} aria-hidden="true" />
        Document en attente de migration
      </p>
    );
  }

  if (resource.externalUrl) {
    return (
      <a
        href={resource.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-honey-600 hover:text-honey-700"
      >
        Ouvrir le lien
        <span className="sr-only">(s&apos;ouvre dans un nouvel onglet)</span>
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    );
  }

  if (resource.fileUrl) {
    return (
      <a
        href={resource.fileUrl}
        download
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-honey-600 hover:text-honey-700"
      >
        <Download size={14} aria-hidden="true" />
        Télécharger
      </a>
    );
  }

  return null;
}
