import { MobileSection } from '@/components/ui/MobileSection';
import { SectionNav } from '@/components/ui/SectionNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AssociationHero } from '@/components/sections/association/AssociationHero';
import { HistorySection } from '@/components/sections/association/HistorySection';
import { MissionsSection } from '@/components/sections/association/MissionsSection';
import { OperatingSection } from '@/components/sections/association/OperatingSection';
import { TimelineSection } from '@/components/sections/association/TimelineSection';
import { BoardSection } from '@/components/sections/association/BoardSection';
import { PartnersSection } from '@/components/sections/association/PartnersSection';
import { JoinCtaSection } from '@/components/sections/home/JoinCtaSection';

const SECTIONS = [
  { id: 'section-histoire', label: 'Histoire' },
  { id: 'section-missions', label: 'Missions' },
  { id: 'section-fonctionnement', label: 'Fonctionnement' },
  { id: 'section-dates', label: 'Dates' },
  { id: 'section-bureau', label: 'Bureau' },
  { id: 'section-partenaires', label: 'Partenaires' },
] as const;

export function AssociationPage() {
  usePageMeta({
    title: "L'association",
    description:
      "Histoire, missions, fonctionnement et bureau de l'association apicole Les Ruches de Buc, à Buc (Yvelines).",
  });

  return (
    <>
      <SectionNav sections={SECTIONS} />
      <AssociationHero />
      <MobileSection id="section-histoire" title="Notre histoire">
        <HistorySection />
      </MobileSection>
      <MobileSection id="section-missions" title="Nos missions">
        <MissionsSection />
      </MobileSection>
      <MobileSection id="section-fonctionnement" title="Notre fonctionnement">
        <OperatingSection />
      </MobileSection>
      <MobileSection id="section-dates" title="Quelques dates">
        <TimelineSection />
      </MobileSection>
      <MobileSection id="section-bureau" title="Le bureau">
        <BoardSection />
      </MobileSection>
      <MobileSection id="section-partenaires" title="Nos partenaires">
        <PartnersSection />
      </MobileSection>
      <JoinCtaSection />
    </>
  );
}
