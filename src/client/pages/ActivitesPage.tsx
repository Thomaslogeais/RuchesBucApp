import { MobileSection } from '@/components/ui/MobileSection';
import { SectionNav } from '@/components/ui/SectionNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ActivitiesHero } from '@/components/sections/activities/ActivitiesHero';
import { ActivitiesList } from '@/components/sections/activities/ActivitiesList';
import { EventsSection } from '@/components/sections/activities/EventsSection';
import { ApiaryCalendarSection } from '@/components/sections/activities/ApiaryCalendarSection';

const SECTIONS = [
  { id: 'section-activites', label: 'Nos activités' },
  { id: 'section-rendez-vous', label: 'Prochains rendez-vous' },
  { id: 'section-calendrier', label: 'Calendrier apicole' },
] as const;

export function ActivitesPage() {
  usePageMeta({
    title: 'Activités',
    description:
      "Activités de l'association Les Ruches de Buc : formation des débutants, visites des ruches, récoltes et prochains rendez-vous.",
  });

  return (
    <>
      <SectionNav sections={SECTIONS} />
      <ActivitiesHero />
      <MobileSection id="section-activites" title="Nos activités">
        <ActivitiesList />
      </MobileSection>
      <MobileSection id="section-rendez-vous" title="Prochains rendez-vous">
        <EventsSection />
      </MobileSection>
      <MobileSection id="section-calendrier" title="Le calendrier apicole">
        <ApiaryCalendarSection />
      </MobileSection>
    </>
  );
}
