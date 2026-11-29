import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RECIPES } from '@/data/recipes';

/**
 * Recettes au miel : une carte par recette, avec une page de détail dédiée.
 * Les recettes sont issues du site officiel ; les contributeurs sont cités.
 */
export function RecipesSection() {
  return (
    <section aria-labelledby="recipes-heading" className="bg-white py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="En cuisine"
          title="Recettes au miel"
          highlight="miel"
          description="Des recettes partagées par les adhérents. Vous avez une recette à partager ? Écrivez-nous à ruchesdebuc@gmail.com."
        />
        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {RECIPES.map((recipe) => (
            <li key={recipe.id}>
              <Link
                to={`/ressources/recettes/${recipe.id}`}
                className="group flex h-full flex-col gap-3 rounded-xl2 border border-ink/10 bg-cream-100 p-6 transition-colors duration-250 hover:border-honey-400"
              >
                <h3 className="font-display text-xl text-ink">{recipe.title}</h3>
                {recipe.author && <p className="text-sm text-ink-muted">Recette de {recipe.author}</p>}
                <p className="text-sm text-ink-soft">
                  {recipe.ingredients.length} ingrédients · {recipe.steps.length} étapes
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-honey-600">
                  Voir la recette
                  <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-250 group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
