import { MobileSection } from '@/components/ui/MobileSection';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { ASSOCIATION_INFO } from '@/data/association';

export function PolitiqueConfidentialitePage() {
  return (
    <PageWrapper
      title="Politique de confidentialité"
      description="Politique de confidentialité du site de l'association Les Ruches de Buc."
    >
      <div className="max-w-3xl mx-auto">
        <h1 className="page-title mb-8">Politique de confidentialité</h1>

        <MobileSection inset title="Données collectées">
          <section aria-labelledby="collecte-title" className="mb-8">
            <h2 id="collecte-title" className="section-title mb-4">
              Données collectées
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Ce site peut collecter les données suivantes via le formulaire de contact : nom,
              prénom et adresse email. Ces données sont utilisées uniquement pour répondre à vos
              demandes et ne sont pas transmises à des tiers.
            </p>
          </section>
        </MobileSection>

        <MobileSection inset title="Cookies">
          <section aria-labelledby="cookies-title" className="mb-8">
            <h2 id="cookies-title" className="section-title mb-4">
              Cookies
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Ce site n'utilise pas de cookies à des fins publicitaires ou de traçage. Des cookies
              techniques peuvent être utilisés pour le bon fonctionnement du site (session,
              préférences).
            </p>
          </section>
        </MobileSection>

        <MobileSection inset title="Vos droits (RGPD)">
          <section aria-labelledby="droits-title" className="mb-8">
            <h2 id="droits-title" className="section-title mb-4">
              Vos droits (RGPD)
            </h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez
              des droits suivants concernant vos données personnelles :
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-1">
              <li>Droit d'accès à vos données</li>
              <li>Droit de rectification</li>
              <li>Droit à l'effacement (« droit à l'oubli »)</li>
              <li>Droit à la limitation du traitement</li>
              <li>Droit d'opposition</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              Pour exercer ces droits, contactez-nous à :{' '}
              <a
                href={`mailto:${ASSOCIATION_INFO.email}`}
                className="text-amber-700 hover:underline"
              >
                {ASSOCIATION_INFO.email}
              </a>
            </p>
          </section>
        </MobileSection>

        <MobileSection inset title="Contact">
          <section aria-labelledby="contact-dpo-title" className="mb-8">
            <h2 id="contact-dpo-title" className="section-title mb-4">
              Contact
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Pour toute question relative à la protection de vos données personnelles, vous pouvez
              contacter l'association {ASSOCIATION_INFO.name} à l'adresse suivante :{' '}
              <a
                href={`mailto:${ASSOCIATION_INFO.email}`}
                className="text-amber-700 hover:underline"
              >
                {ASSOCIATION_INFO.email}
              </a>
            </p>
          </section>
        </MobileSection>
      </div>
    </PageWrapper>
  );
}
