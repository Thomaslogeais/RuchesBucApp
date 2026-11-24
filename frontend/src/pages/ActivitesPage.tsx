import { usePageMeta } from '@/hooks/usePageMeta';
import { ActivitiesHero } from '@/components/sections/activities/ActivitiesHero';
import { ActivitiesList } from '@/components/sections/activities/ActivitiesList';
import { EventsSection } from '@/components/sections/activities/EventsSection';
import { ApiaryCalendarSection } from '@/components/sections/activities/ApiaryCalendarSection';

export function ActivitesPage() {
  usePageMeta({
    title: 'Activités',
    description:
      "Activités de l'association Les Ruches de Buc : formation des débutants, visites des ruches, récoltes et prochains rendez-vous.",
  });

  return (
    <>
      <ActivitiesHero />
      <ActivitiesList />
      <EventsSection />
      <ApiaryCalendarSection />
    </>
  );
}

