import { EventsSection } from '@/components/sections/activities/EventsSection';
import { getMemberEvents } from '@/services/eventService';

/** Planning commun : activités publiques et réservées aux adhérents (page d'arrivée de l'espace). */
export function MemberActivitiesPage() {
  return <EventsSection load={getMemberEvents} />;
}
