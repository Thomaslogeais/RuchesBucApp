import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getRandomPhotos, type PreviewPhoto } from '@/services/galleryService';

/**
 * Aperçu de la galerie : photos publiées tirées au hasard, chacune menant à son album.
 * Sans photo publiée (ou si l'API ne répond pas), la section n'est pas affichée.
 */
export function GalleryPreviewSection() {
  const [photos, setPhotos] = useState<PreviewPhoto[]>([]);

  useEffect(() => {
    let cancelled = false;
    getRandomPhotos()
      .then((data) => {
        if (!cancelled) setPhotos(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (photos.length === 0) return null;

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

        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo.id}>
              <Link
                to={`/galerie/${String(photo.album_id)}`}
                className="group block overflow-hidden rounded-xl2 bg-cream-200"
              >
                <img
                  src={photo.thumbnail_path}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover transition-transform duration-250 group-hover:scale-[1.02]"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
