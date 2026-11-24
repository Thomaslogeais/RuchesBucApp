import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ImageCard } from '@/components/ui/ImageCard';

const RUCHER_LIFE_ITEMS = [
  {
    id: 'formations',
    title: 'Nos formations',
    description: 'Cours théoriques en salle et séances pratiques au rucher, pour apprendre à chaque étape de la saison apicole.',
    to: '/activites',
    alt: 'Adhérents suivant une formation pratique au rucher',
  },
  {
    id: 'ruchers',
    title: 'Nos ruchers collectifs',
    description: 'Deux ruchers, au Pré Clos et au Golf de Buc, gérés collectivement par les adhérents de l\u2019association.',
    to: '/association',
    alt: 'Vue des ruches du rucher collectif',
  },
  {
    id: 'recoltes',
    title: 'Nos récoltes',
    description: 'Miellées et extractions organisées en commun, avec le matériel partagé de l\u2019association.',
    to: '/activites',
    alt: 'Adhérent récoltant du miel au rucher',
  },
] as const;

/**
 * Trois cartes photographiques présentant la vie du rucher.
 * Les images sont chargées en lazy-loading (sous la ligne de flottaison).
 */
export function RucherLifeSection() {
  return (
    <section aria-labelledby="rucher-life-heading" className="bg-cream-200/60 py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Au fil des saisons"
          title="La vie de notre rucher"
          highlight="rucher"
        />
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {RUCHER_LIFE_ITEMS.map((item) => (
            <Link key={item.id} to={item.to} className="group block">
              <ImageCard alt={item.alt} aspect="landscape" />
              <div className="mt-4">
                <p className="font-display text-xl text-ink">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.description}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-honey-600">
                  En savoir plus
                  <ArrowRight
                    size={14}
                    aria-hidden="true"
                    className="transition-transform duration-250 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
