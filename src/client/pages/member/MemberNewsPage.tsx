import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatDateFr } from '@/features/activities/eventUtils';
import { listMemberNews, memberNewsPhotoUrl } from '@/services/memberService';
import { useMemberList } from './useMemberList';

/** Actualités réservées aux adhérents, de la plus récente à la plus ancienne. */
export function MemberNewsPage() {
  const { items: news, loading, error, retry } = useMemberList(listMemberNews);
  return (
    <Container className="py-10 sm:py-14">
      <h2 className="sr-only">Actualités des adhérents</h2>
      {loading && <LoadingState label="Chargement des actualités…" />}
      {error && <ErrorState description={error} onRetry={retry} />}
      {!loading && !error && news.length === 0 && <EmptyState title="Aucune actualité pour le moment" />}
      {news.length > 0 && (
        <ul className="mx-auto max-w-5xl space-y-6">
          {news.map((item) => (
            <li key={item.id} className="rounded-xl2 border border-ink/10 bg-white p-6 sm:p-8">
              <p className="text-xs text-ink-soft">{formatDateFr(item.news_date)}</p>
              <h3 className="mt-1 font-display text-xl text-ink">{item.title}</h3>
              {item.body && <p className="mt-2 whitespace-pre-line text-sm text-ink-muted">{item.body}</p>}
              {item.photos.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {item.photos.map((photo) => (
                    <a key={photo.id} href={memberNewsPhotoUrl(photo.id)} target="_blank" rel="noopener noreferrer">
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
    </Container>
  );
}
