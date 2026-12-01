import { MobileSection } from '@/components/ui/MobileSection';
import { SectionNav } from '@/components/ui/SectionNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { HeroSection } from '@/components/sections/home/HeroSection';
import { ValuesSection } from '@/components/sections/home/ValuesSection';
import { RucherLifeSection } from '@/components/sections/home/RucherLifeSection';
import { UpcomingEventsSection } from '@/components/sections/home/UpcomingEventsSection';
import { AboutSection } from '@/components/sections/home/AboutSection';
import { NewsSection } from '@/components/sections/home/NewsSection';
import { GalleryPreviewSection } from '@/components/sections/home/GalleryPreviewSection';
import { JoinCtaSection } from '@/components/sections/home/JoinCtaSection';

const SECTIONS = [
  { id: 'section-valeurs', label: 'Valeurs' },
  { id: 'section-rucher', label: 'Le rucher' },
  { id: 'section-rendez-vous', label: 'Rendez-vous' },
  { id: 'section-association', label: 'À propos' },
  { id: 'section-actualites', label: 'Actualités' },
  { id: 'section-images', label: 'En images' },
] as const;

export function HomePage() {
  usePageMeta({
    title: 'Les Ruches de Buc',
    description:
      'Association apicole Loi 1901 à Buc (78530, Yvelines). Apiculture de loisir, formation et entraide entre passionnés.',
  });

  return (
    <>
      <SectionNav sections={SECTIONS} />
      <HeroSection />
      <MobileSection id="section-valeurs" title="Nos valeurs">
        <ValuesSection />
      </MobileSection>
      <MobileSection id="section-rucher" title="La vie de notre rucher">
        <RucherLifeSection />
      </MobileSection>
      <MobileSection id="section-rendez-vous" title="Nos prochains rendez-vous">
        <UpcomingEventsSection />
      </MobileSection>
      <MobileSection id="section-association" title="Notre association">
        <AboutSection />
      </MobileSection>
      <MobileSection id="section-actualites" title="Actualités">
        <NewsSection />
      </MobileSection>
      <MobileSection id="section-images" title="Un aperçu de la galerie">
        <GalleryPreviewSection />
      </MobileSection>
      <JoinCtaSection />
    </>
  );
}
