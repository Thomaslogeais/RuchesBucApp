import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { RECIPES } from '@/data/recipes';

/** Page de détail d'une recette, accessible via /ressources/recettes/:id */
export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const recipe = RECIPES.find((item) => item.id === id);

  usePageMeta({
    title: recipe ? `${recipe.title} — Recette` : 'Recette introuvable',
    description: recipe ? `Recette au miel : ${recipe.title}.` : undefined,
  });

  if (!recipe) {
    return (
      <Container className="py-20">
        <EmptyState
          title="Recette introuvable"
          description="Cette recette n'existe pas ou a été déplacée."
          action={
            <Link to="/ressources" className="text-sm font-medium text-honey-600 hover:text-honey-700">
              Retour aux ressources
            </Link>
          }
        />
      </Container>
    );
  }

  return (
    <article className="bg-cream-100 py-14 sm:py-20">
      <Container size="narrow">
        <Link
          to="/ressources"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Toutes les ressources
        </Link>

        <p className="eyebrow mb-3 mt-8">Recette au miel</p>
        <h1 className="page-title">{recipe.title}</h1>
        {recipe.author && <p className="mt-3 text-sm text-ink-muted">Recette de {recipe.author}</p>}

        <section aria-labelledby="ingredients-heading" className="mt-10 rounded-xl2 border border-ink/10 bg-white p-6">
          <h2 id="ingredients-heading" className="font-display text-xl text-ink">Ingrédients</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-muted">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient}>{ingredient}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="steps-heading" className="mt-8">
          <h2 id="steps-heading" className="font-display text-xl text-ink">Préparation</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-relaxed text-ink-muted">
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        {(recipe.temperature !== undefined || recipe.notes) && (
          <p className="mt-8 rounded-xl2 bg-honey-50 px-5 py-4 text-sm text-ink-muted">
            {recipe.temperature !== undefined && <span>Four : {recipe.temperature} °C. </span>}
            {recipe.notes && <span>{recipe.notes}</span>}
          </p>
        )}
      </Container>
    </article>
  );
}
