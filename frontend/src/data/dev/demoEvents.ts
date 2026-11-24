import type { AssociationEvent } from '@/types/events';

/**
 * ⚠️ DONNÉES DE DÉMONSTRATION — DÉVELOPPEMENT UNIQUEMENT.
 * Ces événements sont fictifs et servent uniquement à tester les filtres,
 * le tri et le calendrier. Ils ne doivent jamais être présentés comme réels.
 * Importés conditionnellement via `import.meta.env.DEV` (voir eventService.ts).
 */
export const DEMO_EVENTS: AssociationEvent[] = [
  {
    id: 'demo-atelier-1',
    title: '[DÉMO] Atelier formation',
    description: 'Événement fictif de démonstration.',
    startDate: '2026-12-09T20:30',
    location: 'Lieu de démonstration',
    category: 'formation',
    visibility: 'public',
    isDemo: true,
  },
  {
    id: 'demo-visite-2',
    title: '[DÉMO] Visite du rucher',
    description: 'Événement fictif de démonstration.',
    startDate: '2027-01-16T15:00',
    location: 'Lieu de démonstration',
    category: 'visite',
    visibility: 'public',
    isDemo: true,
  },
  {
    id: 'demo-sensibilisation-3',
    title: '[DÉMO] Sensibilisation scolaire',
    description: 'Événement fictif de démonstration.',
    startDate: '2027-03-20',
    category: 'sensibilisation',
    visibility: 'public',
    isDemo: true,
  },
];
