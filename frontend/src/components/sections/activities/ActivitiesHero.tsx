import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { JoinButton } from '@/components/ui/JoinButton';

/**
 * Hero de la page Activités.
 * La photographie d'activité collective sera fournie par l'association (droits à obtenir) :
 * en attendant, un placeholder SVG local explicite est utilisé.
 */
export function ActivitiesHero() {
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
          src="/images/hero/apiculteur-placeholder.svg"
          alt="Adhérents réunis lors d'une activité collective au rucher (illustration provisoire)"
          className="w-full rounded-xl2 object-cover"
          decoding="async"
        />
      }
    />
  );
}
