import { BookOpen, Users, Leaf } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { HexagonIcon } from '@/components/ui/HexagonIcon';

const VALUES = [
  {
    icon: <BookOpen size={24} aria-hidden="true" />,
    title: 'Apprendre',
    description: 'Découvrir et se former à l\u2019apiculture.',
  },
  {
    icon: <Users size={24} aria-hidden="true" />,
    title: 'Partager',
    description: 'Transmettre et mutualiser nos connaissances.',
  },
  {
    icon: <Leaf size={24} aria-hidden="true" />,
    title: 'Préserver',
    description: 'Sensibiliser à la biodiversité et aux pollinisateurs.',
  },
];

/**
 * Trois valeurs fondatrices de l'association, présentées sobrement
 * (icônes hexagonales dorées, sans cartes épaisses ni ombres marquées).
 */
export function ValuesSection() {
  return (
    <section aria-labelledby="values-heading" className="py-16 sm:py-20">
      <Container>
        <h2 id="values-heading" className="sr-only">
          Nos valeurs
        </h2>
        <div className="grid grid-cols-1 gap-10 text-center sm:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="flex flex-col items-center gap-4">
              <HexagonIcon icon={value.icon} size="lg" />
              <div>
                <p className="font-display text-xl font-semibold text-ink">{value.title}</p>
                <p className="mt-1 text-sm text-ink-muted">{value.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
