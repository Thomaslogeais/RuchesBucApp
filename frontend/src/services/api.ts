/**
 * Couche de service API — PHASE 2
 *
 * Ce fichier sera utilisé pour communiquer avec le backend FastAPI.
 * En phase 1, il est vide. Les fonctions seront ajoutées progressivement
 * lors de l'implémentation du backend.
 *
 * URL de base : import.meta.env.VITE_API_URL
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL as string | undefined ?? '';

// Exemple de structure future :
// export async function fetchArticles(): Promise<Article[]> { ... }
// export async function fetchEvents(): Promise<CalendarEvent[]> { ... }
