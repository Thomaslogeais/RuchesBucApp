import type { Resource } from '@/types/resources';
import type { Recipe } from '@/types/content';
import { RESOURCES } from '@/data/resources';
import { BOOK_RESOURCES } from '@/data/book-resources';
import { RECIPES } from '@/data/recipes';

/**
 * Contrat du service de ressources.
 * Phase actuelle : données locales vérifiées.
 * Phase 2 : une implémentation HTTP (FastAPI) remplacera celle-ci sans toucher l'UI.
 */
export interface ResourceService {
  getResources(): Promise<Resource[]>;
  getRecipes(): Promise<Recipe[]>;
  getRecipeById(id: string): Promise<Recipe | undefined>;
}

/** Ne garde que les ressources publiques, sans chemin vers un espace réservé */
export function keepPublicResources(resources: Resource[]): Resource[] {
  return resources.filter((resource) => !resource.fileUrl?.startsWith('/adherents/'));
}

export const localResourceService: ResourceService = {
  getResources() {
    return Promise.resolve(keepPublicResources([...RESOURCES, ...BOOK_RESOURCES]));
  },
  getRecipes() {
    return Promise.resolve(RECIPES);
  },
  getRecipeById(id: string) {
    return Promise.resolve(RECIPES.find((recipe) => recipe.id === id));
  },
};
