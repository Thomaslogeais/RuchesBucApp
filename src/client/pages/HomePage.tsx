import { usePageMeta } from '@/hooks/usePageMeta';
import { HeroSection } from '@/components/sections/home/HeroSection';
import { ValuesSection } from '@/components/sections/home/ValuesSection';
import { RucherLifeSection } from '@/components/sections/home/RucherLifeSection';
import { UpcomingEventsSection } from '@/components/sections/home/UpcomingEventsSection';
import { AboutSection } from '@/components/sections/home/AboutSection';
import { NewsSection } from '@/components/sections/home/NewsSection';
import { GalleryPreviewSection } from '@/components/sections/home/GalleryPreviewSection';
import { JoinCtaSection } from '@/components/sections/home/JoinCtaSection';

export function HomePage() {
  usePageMeta({
    title: 'Les Ruches de Buc',
    description:
      "Association apicole Loi 1901 à Buc (78530, Yvelines). Apiculture de loisir, formation et entraide entre passionnés.",
  });

  return (
    <>
      <HeroSection />
      <ValuesSection />
      <RucherLifeSection />
      <UpcomingEventsSection />
      <AboutSection />
      <NewsSection />
      <GalleryPreviewSection />
      <JoinCtaSection />
    </>
  );
}

