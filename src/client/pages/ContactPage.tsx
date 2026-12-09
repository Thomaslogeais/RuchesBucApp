import { MobileSection } from '@/components/ui/MobileSection';
import { Mail, MapPin, Clock } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ASSOCIATION_INFO } from '@/data/association';
import { Container } from '@/components/ui/Container';
import { ContactForm } from '@/components/sections/contact/ContactForm';

/**
 * Page Contact. Coordonnées limitées aux informations publiques vérifiées :
 * e-mail officiel et adresse de l'association. Aucune position précise des ruchers.
 */
export function ContactPage() {
  usePageMeta({
    title: 'Contact',
    description: "Contacter l'association Les Ruches de Buc, à Buc (Yvelines).",
  });

  return (
    <>
      <section className="bg-cream-100 pt-14 sm:pt-20">
        <Container>
          <p className="eyebrow mb-4">Nous écrire</p>
          <h1 className="page-title max-w-3xl">
            Une question, une <span className="text-highlight">envie</span> de nous rejoindre&nbsp;?
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted">
            Écrivez-nous : le bureau de l&apos;association vous répondra dès que possible.
          </p>
        </Container>
      </section>

      <section className="bg-cream-100 py-14 sm:py-20">
        <Container className="grid gap-1 sm:gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <MobileSection inset title="Nos coordonnées">
            <aside aria-labelledby="coords-heading" className="space-y-8">
              <h2 id="coords-heading" className="font-display text-2xl text-ink">
                Nos coordonnées
              </h2>
              <ul className="space-y-6 text-sm text-ink-muted">
                <li className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-ink">Adresse e-mail</p>
                    <a
                      href={`mailto:${ASSOCIATION_INFO.email}`}
                      className="underline hover:text-ink"
                    >
                      {ASSOCIATION_INFO.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-ink">Localisation</p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${ASSOCIATION_INFO.address.street}, ${ASSOCIATION_INFO.address.postalCode} ${ASSOCIATION_INFO.address.city}, ${ASSOCIATION_INFO.address.country}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-ink"
                    >
                      {ASSOCIATION_INFO.address.street}
                      <br />
                      {ASSOCIATION_INFO.address.postalCode} {ASSOCIATION_INFO.address.city},{' '}
                      {ASSOCIATION_INFO.address.department}
                      <span className="sr-only"> (voir sur Google Maps, nouvel onglet)</span>
                    </a>
                    <p className="mt-1 text-xs text-ink-soft">
                      Les emplacements précis des ruchers ne sont pas publiés.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-ink">Horaires</p>
                    <p>Non précisés sur le site officiel de l&apos;association.</p>
                  </div>
                </li>
              </ul>
            </aside>
          </MobileSection>

          <MobileSection inset title="Envoyer un message">
            <ContactForm />
          </MobileSection>
        </Container>
      </section>
    </>
  );
}
