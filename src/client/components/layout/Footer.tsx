import { Link } from 'react-router-dom';
import { Mail, MapPin, Lock } from 'lucide-react';
import { ASSOCIATION_INFO, ASSOCIATION_MAPS_URL } from '@/data/association';
import { FOOTER_NAV_LINKS, FOOTER_LEGAL_LINKS } from '@/data/navigation';
import { PUBLIC_PARTNERS } from '@/data/partners';
import { Container } from '@/components/ui/Container';
import { Logo } from './Logo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-forest-700 text-cream-100">
      <Container className="pb-16 pt-6 sm:py-14">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-10 lg:grid-cols-4">
          {/* Identité */}
          <div className="col-span-2 sm:col-span-1">
            <Logo variant="dark" className="mb-3" />
            <p className="text-sm leading-relaxed text-cream-100/90">
              {ASSOCIATION_INFO.legalForm} dédiée à l&apos;apiculture de loisir à Buc (Yvelines).
            </p>
            <p className="mt-3 text-xs text-cream-100/80">N° NAPI : {ASSOCIATION_INFO.napiNumber}</p>
            <p className="text-xs text-cream-100/80">
              Affiliée : {ASSOCIATION_INFO.affiliations.join(' & ')}
            </p>
          </div>

          {/* Navigation secondaire */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Le site</h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="inline-flex items-center gap-1.5 text-cream-100/90 transition-colors hover:text-honey-200"
                  >
                    {link.path === '/adherents' && <Lock size={12} aria-hidden="true" />}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Contact</h3>
            <ul className="space-y-2.5 text-sm text-cream-100/90">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 hidden shrink-0 sm:block text-honey-500" aria-hidden="true" />
                <a
                  href={ASSOCIATION_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-honey-200 hover:underline"
                >
                  {ASSOCIATION_INFO.address.street}
                  <br />
                  {ASSOCIATION_INFO.address.postalCode} {ASSOCIATION_INFO.address.city},{' '}
                  {ASSOCIATION_INFO.address.department}
                  <span className="sr-only"> (voir sur Google Maps, nouvel onglet)</span>
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="hidden shrink-0 sm:block text-honey-500" aria-hidden="true" />
                <a
                  href={`mailto:${ASSOCIATION_INFO.email}`}
                  className="min-w-0 break-words transition-colors hover:text-honey-200"
                >
                  {ASSOCIATION_INFO.email}
                </a>
              </li>
            </ul>

            <h3 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-white">
              Informations légales
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_LEGAL_LINKS.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-cream-100/90 transition-colors hover:text-honey-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Partenaires */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">
              Partenaires &amp; affiliations
            </h3>
            <ul className="space-y-2 text-sm text-cream-100/90">
              {PUBLIC_PARTNERS.map((partner) => (
                <li key={partner.id}>
                  {partner.url ? (
                    <a href={partner.url} target="_blank" rel="noopener noreferrer" className="hover:text-honey-300 hover:underline">
                      {partner.name}
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  ) : (
                    partner.name
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 border-t border-white/10 pt-6 text-center">
          <p className="text-xs text-cream-100/80">
            © {currentYear} {ASSOCIATION_INFO.name} – Fondée en {ASSOCIATION_INFO.foundedYear} – Tous droits
            réservés.
          </p>
        </div>
      </Container>
    </footer>
  );
}


