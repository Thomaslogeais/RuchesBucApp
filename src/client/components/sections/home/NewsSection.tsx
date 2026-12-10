import { useEffect, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDateFr } from '@/features/activities/eventUtils';
import { getPublicNews, publicNewsPhotoUrl, type PublicNews } from '@/services/newsService';

/**
 * Section Actualités de l'accueil : les 3 dernières actualités publiques, publiées depuis
 * l'administration (onglet « Actualités », visibilité « Public »).
 */
export function NewsSection() {
  const [news, setNews] = useState<PublicNews[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPublicNews()
      .then((items) => {
        if (!cancelled) setNews(items);
      })
      .catch(() => {
        if (!cancelled) setNews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="news-heading" className="bg-cream-200/60 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Vie associative" title="Actualités" align="center" />
        {news?.length === 0 && (
          <div className="mx-auto mt-10 max-w-xl">
            <EmptyState
              title="Aucune actualité publiée pour le moment"
              description="Les dernières nouvelles de l'association seront bientôt disponibles ici."
              icon={<Newspaper size={22} aria-hidden="true" />}
            />
          </div>
        )}
        {news && news.length > 0 && (
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {news.map((item) => {
              const photo = item.photos[0];
              return (
                <li key={item.id} className="flex flex-col overflow-hidden rounded-xl2 border border-ink/10 bg-white">
                  {photo && (
                    <img
                      src={publicNewsPhotoUrl(photo.id)}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      className="aspect-[4/3] w-full bg-cream-200 object-cover"
                    />
                  )}
                  <div className="p-5">
                    <p className="text-xs text-ink-soft">{formatDateFr(item.news_date)}</p>
                    <h3 className="mt-1 font-display text-lg text-ink">{item.title}</h3>
                    {item.body && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{item.body}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </section>
  );
}
