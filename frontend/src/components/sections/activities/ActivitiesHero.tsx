import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { JoinButton } from '@/components/ui/JoinButton';
import { useSiteImage } from '@/hooks/useSiteImage';

/**
 * Hero de la page Activités.
 * La photographie d'activité collective sera fournie par l'association (droits à obtenir) :
 * en attendant, un placeholder SVG local explicite est utilisé.
 */
export function ActivitiesHero() {
  const image = useSiteImage('activities-hero');
  return (
    <PageHero
      eyebrow="Activités · Formation · Entraide"
      title="Apprendre et partager au rucher"
      highlight="partager"
      description="Formations, visites des ruches, entretien des colonies et récoltes collectives : découvrez ce que l'association propose tout au long de l'année."
      actions={
        <>
          <JoinButton />
          <Button to="#evenements" variant="outline">
            Prochains rendez-vous
          </Button>
        </>
      }
      image={
        <img
          src={image.src}
          alt={image.alt}
          className="w-full rounded-xl2 object-cover"
          decoding="async"
        />
      }
    />
  );
}
