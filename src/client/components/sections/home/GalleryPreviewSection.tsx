import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ImageCard } from '@/components/ui/ImageCard';
import { GALLERY_MOMENTS } from '@/data/gallery';

const PREVIEW_COUNT = 4;

/**
 * Aperçu photographique de la vie de l'association, avec lien vers la galerie complète.
 * Les photographies elles-mêmes sont en attente d'autorisation de publication
 * (voir references/missing-content.md) : les cartes affichent un placeholder explicite.
 */
export function GalleryPreviewSection() {
  const preview = GALLERY_MOMENTS.slice(0, PREVIEW_COUNT);

  return (
    <section aria-labelledby="gallery-preview-heading" className="py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow="En images" title="Un aperçu de la galerie" highlight="galerie" />
          <Link
            to="/galerie"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-honey-600 hover:text-honey-700"
          >
            Voir la galerie
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {preview.map((moment) => (
            <ImageCard key={moment.id} alt={moment.caption} aspect="square" />
          ))}
        </div>
      </Container>
    </section>
  );
}
