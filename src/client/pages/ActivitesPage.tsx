import { MobileSection } from '@/components/ui/MobileSection';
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
      <MobileSection title="Nos activités">
        <ActivitiesList />
      </MobileSection>
      <MobileSection title="Prochains rendez-vous">
        <EventsSection />
      </MobileSection>
      <MobileSection title="Le calendrier apicole">
        <ApiaryCalendarSection />
      </MobileSection>
    </>
  );
}
