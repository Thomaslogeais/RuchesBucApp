import { MobileSection } from '@/components/ui/MobileSection';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { ASSOCIATION_INFO } from '@/data/association';

export function MentionsLegalesPage() {
  return (
    <PageWrapper
      title="Mentions légales"
      description="Mentions légales du site de l'association Les Ruches de Buc."
    >
      <div className="max-w-3xl mx-auto prose prose-gray">
        <h1 className="page-title mb-8">Mentions légales</h1>

        <MobileSection inset title="Éditeur du site">
          <section aria-labelledby="editeur-title" className="mb-8">
            <h2 id="editeur-title" className="section-title mb-4">
              Éditeur du site
            </h2>
            <dl className="space-y-2 text-gray-700">
              <div>
                <dt className="font-medium">Nom :</dt>
                <dd>{ASSOCIATION_INFO.name}</dd>
              </div>
              <div>
                <dt className="font-medium">Forme juridique :</dt>
                <dd>{ASSOCIATION_INFO.legalForm}</dd>
              </div>
              <div>
                <dt className="font-medium">Siège social :</dt>
                <dd>
                  {ASSOCIATION_INFO.address.city} {ASSOCIATION_INFO.address.postalCode},{' '}
                  {ASSOCIATION_INFO.address.department}, {ASSOCIATION_INFO.address.country}
                </dd>
              </div>
              <div>
                <dt className="font-medium">Numéro NAPI :</dt>
                <dd>{ASSOCIATION_INFO.napiNumber}</dd>
              </div>
              <div>
                <dt className="font-medium">Contact :</dt>
                <dd>
                  <a
                    href={`mailto:${ASSOCIATION_INFO.email}`}
                    className="text-amber-700 hover:underline"
                  >
                    {ASSOCIATION_INFO.email}
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </MobileSection>

        <MobileSection inset title="Hébergeur">
          <section aria-labelledby="hebergeur-title" className="mb-8">
            <h2 id="hebergeur-title" className="section-title mb-4">
              Hébergeur
            </h2>
            <p className="text-gray-500 italic">
              Informations à compléter lors de la mise en ligne.
            </p>
          </section>
        </MobileSection>

        <MobileSection inset title="Propriété intellectuelle">
          <section aria-labelledby="propriete-title" className="mb-8">
            <h2 id="propriete-title" className="section-title mb-4">
              Propriété intellectuelle
            </h2>
            <p className="text-gray-700 leading-relaxed">
              L'ensemble des contenus présents sur ce site (textes, images, documents) sont la
              propriété de l'association {ASSOCIATION_INFO.name} ou de leurs auteurs respectifs.
              Toute reproduction sans autorisation préalable est interdite.
            </p>
          </section>
        </MobileSection>

        <MobileSection inset title="Limitation de responsabilité">
          <section aria-labelledby="responsabilite-title" className="mb-8">
            <h2 id="responsabilite-title" className="section-title mb-4">
              Limitation de responsabilité
            </h2>
            <p className="text-gray-700 leading-relaxed">
              L'association s'efforce de maintenir les informations de ce site à jour et exactes.
              Elle ne saurait être tenue responsable d'éventuelles erreurs ou omissions.
            </p>
          </section>
        </MobileSection>
      </div>
    </PageWrapper>
  );
}
