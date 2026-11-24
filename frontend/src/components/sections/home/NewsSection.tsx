import { Newspaper } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';

/**
 * Section Actualités.
 *
 * Aucune actualité vérifiée n'est disponible pour le moment : le contenu
 * sera alimenté via l'interface d'administration (phase 2). Un état vide
 * explicite est affiché plutôt que d'inventer des annonces.
 */
export function NewsSection() {
  return (
    <section aria-labelledby="news-heading" className="bg-cream-200/60 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Vie associative" title="Actualités" align="center" />
        <div className="mx-auto mt-10 max-w-xl">
          <EmptyState
            title="Aucune actualité publiée pour le moment"
            description="Les dernières nouvelles de l'association seront bientôt disponibles ici."
            icon={<Newspaper size={22} aria-hidden="true" />}
          />
        </div>
      </Container>
    </section>
  );
}
