import { usePageMeta } from '@/hooks/usePageMeta';
import { AlbumsExplorer } from '@/components/sections/gallery/AlbumsExplorer';

export function GaleriePage() {
  usePageMeta({
    title: 'Galerie',
    description:
      "Galerie photographique des Ruches de Buc : vie du rucher, formations, récoltes et événements de l'association.",
  });

  return (
    <>
      <section className="bg-cream-100 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow mb-4">Retour en images</p>
          <h1 className="page-title max-w-3xl">
            La vie du <span className="text-highlight">rucher</span>, saison après saison
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted">
            Formations, récoltes et moments partagés entre adhérents. Les photographies sont publiées
            avec l&apos;accord des personnes concernées.
          </p>
        </div>
      </section>
      <AlbumsExplorer />
    </>
  );
}
