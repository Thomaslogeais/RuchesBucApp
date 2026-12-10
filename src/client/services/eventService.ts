import type { AssociationEvent } from '@/types/events';
import { ASSOCIATION_EVENTS } from '@/data/association-events';
import { DEMO_EVENTS } from '@/data/dev/demoEvents';
import { apiRequest } from '@/services/api';

/**
 * Contrat du service d'événements.
 * L'implémentation HTTP (API Hono) est utilisée par défaut ;
 * l'implémentation locale reste disponible en repli explicite.
 */
export interface EventService {
  /** Événements publics uniquement, triés par date croissante */
  getPublicEvents(): Promise<AssociationEvent[]>;
}

/** Forme renvoyée par GET /api/events (schéma PublicEventOut du backend) */
interface PublicEventDto {
  id: number;
  title: string;
  description: string;
  start_date: string;
  end_date: string | null;
  start_time?: string | null;
  end_time?: string | null;
  day_times?: { start_time: string | null; end_time: string | null }[];
  location: string | null;
  category: AssociationEvent['category'];
  image_path: string | null;
  visibility?: AssociationEvent['visibility'];
}

/** Convertit le DTO API vers le type frontend. */
export function mapEventDto(dto: PublicEventDto): AssociationEvent {
  return {
    id: String(dto.id),
    title: dto.title,
    description: dto.description,
    startDate: dto.start_date,
    endDate: dto.end_date ?? undefined,
    startTime: dto.start_time ?? undefined,
    endTime: dto.end_time ?? undefined,
    dayTimes: dto.day_times?.map((d) => ({ startTime: d.start_time ?? undefined, endTime: d.end_time ?? undefined })),
    location: dto.location ?? undefined,
    category: dto.category,
    image: dto.image_path ?? undefined,
    visibility: dto.visibility ?? 'public',
  };
}

/** Planning commun de l'espace adhérents : activités publiques ET réservées aux adhérents (session requise). */
export async function getMemberEvents(): Promise<AssociationEvent[]> {
  const items = await apiRequest<PublicEventDto[]>('/private/member/events');
  return items.map(mapEventDto);
}

/** Implémentation HTTP : consomme GET /api/events via le client centralisé. */
export const apiEventService: EventService = {
  async getPublicEvents() {
    const items = await apiRequest<PublicEventDto[]>('/events');
    return keepPublicOnly(items.map(mapEventDto));
  },
};

/**
 * Filtre de sécurité : ne laisse passer que les événements publics.
 * Appliqué à CHAQUE source, y compris en cas de données injectées par erreur.
 */
export function keepPublicOnly(events: AssociationEvent[]): AssociationEvent[] {
  return events.filter((event) => event.visibility === 'public');
}

/**
 * Implémentation locale : lit les données statiques vérifiées.
 * Les données de démonstration ne sont incluses qu'en développement.
 */
export const localEventService: EventService = {
  getPublicEvents() {
    const sources: AssociationEvent[] = [
      ...ASSOCIATION_EVENTS,
      ...(import.meta.env.DEV ? DEMO_EVENTS : []),
    ];
    const sorted = keepPublicOnly(sources).sort((a, b) => a.startDate.localeCompare(b.startDate));
    return Promise.resolve(sorted);
  },
};

/**
 * Service utilis� par l'application : l'API est la source par d�faut.
 * Le repli local (donn�es v�rifi�es) n'est utilis� que si l'API est explicitement d�sactiv�e.
 */
export const eventService: EventService = import.meta.env.VITE_USE_LOCAL_DATA === 'true' ? localEventService : apiEventService;

