import { MobileSection } from '@/components/ui/MobileSection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ResourceExplorer } from '@/components/sections/resources/ResourceExplorer';
import { RecipesSection } from '@/components/sections/resources/RecipesSection';

export function RessourcesPage() {
  usePageMeta({
    title: 'Ressources',
    description:
      "Ressources publiques de l'association Les Ruches de Buc : guides apicoles, livres, vidéos, recettes au miel et liens utiles.",
  });

  return (
    <>
      <section className="bg-cream-100 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow mb-4">Documentation · Lectures · Recettes</p>
          <h1 className="page-title max-w-3xl">
            Ressources pour <span className="text-highlight">apprendre</span> et partager
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted">
            Guides, documents de formation, bibliothèque et recettes proposés par
            l&apos;association.
          </p>
        </div>
      </section>
      <MobileSection title="Guides, documents et lectures">
        <ResourceExplorer />
      </MobileSection>
      <MobileSection title="Recettes au miel">
        <RecipesSection />
      </MobileSection>
    </>
  );
}
