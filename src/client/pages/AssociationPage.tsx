import { MobileSection } from '@/components/ui/MobileSection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { AssociationHero } from '@/components/sections/association/AssociationHero';
import { HistorySection } from '@/components/sections/association/HistorySection';
import { MissionsSection } from '@/components/sections/association/MissionsSection';
import { OperatingSection } from '@/components/sections/association/OperatingSection';
import { TimelineSection } from '@/components/sections/association/TimelineSection';
import { BoardSection } from '@/components/sections/association/BoardSection';
import { PartnersSection } from '@/components/sections/association/PartnersSection';
import { JoinCtaSection } from '@/components/sections/home/JoinCtaSection';

export function AssociationPage() {
  usePageMeta({
    title: "L'association",
    description:
      "Histoire, missions, fonctionnement et bureau de l'association apicole Les Ruches de Buc, à Buc (Yvelines).",
  });

  return (
    <>
      <AssociationHero />
      <MobileSection title="Notre histoire">
        <HistorySection />
      </MobileSection>
      <MobileSection title="Nos missions">
        <MissionsSection />
      </MobileSection>
      <MobileSection title="Notre fonctionnement">
        <OperatingSection />
      </MobileSection>
      <MobileSection title="Quelques dates">
        <TimelineSection />
      </MobileSection>
      <MobileSection title="Le bureau">
        <BoardSection />
      </MobileSection>
      <MobileSection title="Nos partenaires">
        <PartnersSection />
      </MobileSection>
      <JoinCtaSection />
    </>
  );
}
