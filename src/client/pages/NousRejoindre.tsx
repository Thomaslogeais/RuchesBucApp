import { MobileSection } from '@/components/ui/MobileSection';
import { SectionNav } from '@/components/ui/SectionNav';
import { Link } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Container } from '@/components/ui/Container';
import { MembershipForm } from '@/components/sections/contact/MembershipForm';
import { MEMBERSHIP_STEPS, MEMBERSHIP_FAQ } from '@/data/membership';
import { useSiteImage } from '@/hooks/useSiteImage';

const SECTIONS = [
  { id: 'section-pourquoi', label: 'Pourquoi' },
  { id: 'section-public', label: 'Pour qui' },
  { id: 'section-debutants', label: 'Débutants' },
  { id: 'section-questions', label: 'Questions fréquentes' },
  { id: 'section-demande', label: 'Adhérer' },
] as const;

/**
 * Page « Nous rejoindre ». Aucun tarif ni période d'inscription n'est affiché :
 * ces informations ne sont pas publiées par l'association.
 */
export function NousRejoindre() {
  const image = useSiteImage('join-hero');
  usePageMeta({
    title: 'Nous rejoindre',
    description:
      "Rejoindre l'association Les Ruches de Buc : débutants bienvenus, formations au rucher, démarches d'adhésion.",
  });

  return (
    <>
      <SectionNav sections={SECTIONS} />
      <section className="bg-cream-100 pt-14 sm:pt-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-4">Bienvenue</p>
            <h1 className="page-title">
              Vous voulez découvrir l&apos;<span className="text-highlight">apiculture</span>&nbsp;?
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-muted">
              Que vous soyez curieux, débutant ou déjà passionné, l&apos;association accueille les
              personnes qui souhaitent apprendre et partager autour des abeilles, à Buc.
            </p>
          </div>
          <img
            src={image.src}
            alt={image.alt}
            width={800}
            height={900}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] sm:aspect-[4/5] w-full rounded-xl2 bg-cream-200 object-cover"
          />
        </Container>
      </section>

      <MobileSection id="section-pourquoi" title="Pourquoi rejoindre l’association ?">
        <section aria-labelledby="why-heading" className="bg-white py-16 sm:py-20">
          <Container size="narrow">
            <h2 id="why-heading" className="section-title">
              Pourquoi <span className="text-highlight">rejoindre</span> l&apos;association&nbsp;?
            </h2>
            <p className="mt-6 text-base leading-relaxed text-ink-muted">
              L&apos;association a pour objectif d&apos;assurer la formation des néophytes, de
              favoriser l&apos;entraide entre apiculteurs (partage d&apos;expériences, prêt de
              matériel) et de sensibiliser à la préservation du biotope.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Les adhérents partagent des ruchers collectifs, des achats groupés et des miellées en
              commun.
            </p>
          </Container>
        </section>
      </MobileSection>

      <MobileSection id="section-public" title="À qui s’adresse l’association ?">
        <section aria-labelledby="audience-heading" className="bg-cream-200/60 py-16 sm:py-20">
          <Container>
            <h2 id="audience-heading" className="section-title">
              À qui s&apos;adresse l&apos;<span className="text-highlight">association</span>&nbsp;?
            </h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <li className="border-t border-honey-300 pt-5">
                <p className="font-display text-xl text-ink">Les débutants</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Pour apprendre les gestes de base, sans connaissance préalable.
                </p>
              </li>
              <li className="border-t border-honey-300 pt-5">
                <p className="font-display text-xl text-ink">Les passionnés</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Pour partager ses expériences et progresser en collectif.
                </p>
              </li>
              <li className="border-t border-honey-300 pt-5">
                <p className="font-display text-xl text-ink">Les curieux</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Pour découvrir le monde des abeilles et la biodiversité.
                </p>
              </li>
            </ul>
          </Container>
        </section>
      </MobileSection>

      <MobileSection id="section-debutants" title="Accompagnement des débutants">
        <section aria-labelledby="support-heading" className="bg-cream-100 py-16 sm:py-20">
          <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 id="support-heading" className="section-title">
                Accompagnement des <span className="text-highlight">débutants</span>
              </h2>
              <p className="mt-6 text-base leading-relaxed text-ink-muted">
                Les nouveaux adhérents suivent des cours théoriques en salle, d&apos;octobre à
                février, puis des séances pratiques au rucher, de mars à juin. Les thèmes incluent
                la sécurité, le cycle de vie de l&apos;abeille, l&apos;hivernage et la lutte contre
                le varroa.
              </p>
              <p className="mt-6 text-xs text-ink-soft">
                Calendrier tiré du programme de la saison de l&apos;association.
              </p>
            </div>
            <ol className="space-y-6">
              {MEMBERSHIP_STEPS.map((step, index) => (
                <li key={step.id} className="flex gap-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border border-honey-500 font-display text-honey-600">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-display text-lg text-ink">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      </MobileSection>

      <MobileSection id="section-questions" title="Questions fréquentes">
        <section aria-labelledby="faq-heading" className="bg-white py-16 sm:py-20">
          <Container size="narrow">
            <h2 id="faq-heading" className="section-title">
              Questions fréquentes
            </h2>
            <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {MEMBERSHIP_FAQ.map((item) => (
                <details key={item.id} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-ink">
                    {item.question}
                    <span
                      className="text-honey-600 transition-transform duration-250 group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>
      </MobileSection>

      <MobileSection id="section-demande" title="Faire une demande d’adhésion">
        <section
          id="demande"
          aria-labelledby="form-heading"
          className="bg-cream-100 py-16 sm:py-20"
        >
          <Container size="narrow">
            <h2 id="form-heading" className="section-title">
              Faire une demande d&apos;adhésion
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Remplissez ce formulaire. Une demande n&apos;est pas automatiquement acceptée : le
              bureau l&apos;étudie et revient vers vous. Vous pouvez aussi écrire à{' '}
              <a href="mailto:ruchesdebuc@gmail.com" className="underline hover:text-ink">
                ruchesdebuc@gmail.com
              </a>
              .
            </p>
            <div className="mt-10">
              <MembershipForm />
            </div>
            <p className="mt-8 text-sm text-ink-soft">
              Une question avant de vous lancer&nbsp;?{' '}
              <Link to="/contact" className="underline hover:text-ink">
                Contactez-nous
              </Link>
              .
            </p>
          </Container>
        </section>
      </MobileSection>
    </>
  );
}
