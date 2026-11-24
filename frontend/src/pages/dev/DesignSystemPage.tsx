import { useState } from 'react';
import {
  BookOpen,
  Users,
  ShieldCheck,
  Calendar,
  Mail,
  AlertTriangle,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageCard } from '@/components/ui/ImageCard';
import { HexagonIcon } from '@/components/ui/HexagonIcon';
import { Badge } from '@/components/ui/Badge';
import { PageHero } from '@/components/ui/PageHero';
import { Divider } from '@/components/ui/Divider';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';

/**
 * Page de démonstration interne du design system.
 * Accessible uniquement en développement (voir App.tsx — route montée si import.meta.env.DEV).
 * Ne doit jamais être exposée en production.
 */
export function DesignSystemPage() {
  const [showLoading, setShowLoading] = useState(false);

  return (
    <div className="bg-cream-100">
      <PageHero
        eyebrow="Design system · Dev only"
        title="Les composants des Ruches de Buc"
        highlight="Ruches de Buc"
        description="Référence visuelle interne : palette, typographie et composants réutilisables du site. Cette page n'est jamais exposée en production."
        actions={
          <>
            <Button variant="primary">Bouton primary</Button>
            <Button variant="outline">Bouton outline</Button>
          </>
        }
      />

      <Container className="space-y-20 pb-24">
        {/* Palette de couleurs */}
        <section aria-labelledby="palette-heading">
          <SectionHeading eyebrow="Fondations" title="Palette de couleurs" highlight="couleurs" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { name: 'Background', className: 'bg-cream-100 border border-ink/10', textClass: 'text-ink' },
              { name: 'Surface', className: 'bg-cream-200', textClass: 'text-ink' },
              { name: 'Blanc', className: 'bg-white border border-ink/10', textClass: 'text-ink' },
              { name: 'Or miel', className: 'bg-honey-500', textClass: 'text-white' },
              { name: 'Or (contraste AA)', className: 'bg-honey-600', textClass: 'text-white' },
              { name: 'Vert forêt', className: 'bg-forest-500', textClass: 'text-white' },
              { name: 'Footer vert', className: 'bg-forest-700', textClass: 'text-white' },
            ].map((swatch) => (
              <div key={swatch.name} className="overflow-hidden rounded-xl2 shadow-subtle">
                <div className={`flex h-20 items-end p-3 ${swatch.className}`}>
                  <span className={`text-xs font-medium ${swatch.textClass}`}>{swatch.name}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Divider variant="hex" />

        {/* Typographie */}
        <section aria-labelledby="typo-heading">
          <SectionHeading eyebrow="Fondations" title="Typographie" />
          <div className="mt-8 space-y-6">
            <div>
              <p className="eyebrow mb-2">Playfair Display — Titres</p>
              <h1 className="page-title">
                Cultivons ensemble l&apos;avenir des <span className="text-highlight">abeilles</span>
              </h1>
            </div>
            <div>
              <p className="eyebrow mb-2">Inter — Texte courant</p>
              <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
                Une association de passionnés qui fait vivre une apiculture locale, accessible et solidaire à
                Buc. Ce paragraphe illustre le corps de texte standard utilisé sur l&apos;ensemble du site.
              </p>
            </div>
          </div>
        </section>

        <Divider />

        {/* Boutons */}
        <section aria-labelledby="buttons-heading">
          <SectionHeading eyebrow="Composants" title="Boutons" />
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="primary" size="sm">Primary (sm)</Button>
            <Button variant="primary" size="lg">Primary (lg)</Button>
            <Button variant="primary" disabled>Désactivé</Button>
          </div>
        </section>

        <Divider />

        {/* Badges */}
        <section aria-labelledby="badges-heading">
          <SectionHeading eyebrow="Composants" title="Badges" />
          <div className="mt-8 flex flex-wrap gap-3">
            <Badge variant="honey">Saison 7</Badge>
            <Badge variant="forest">Événement récurrent</Badge>
            <Badge variant="neutral">Historique</Badge>
          </div>
        </section>

        <Divider />

        {/* Hexagon icons */}
        <section aria-labelledby="hex-heading">
          <SectionHeading eyebrow="Composants" title="Icônes hexagonales" />
          <div className="mt-8 grid grid-cols-3 gap-8 sm:grid-cols-5">
            <div className="flex flex-col items-center gap-2 text-center">
              <HexagonIcon icon={<BookOpen size={22} aria-hidden="true" />} />
              <span className="text-sm text-ink-muted">Apprendre</span>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <HexagonIcon icon={<Users size={22} aria-hidden="true" />} />
              <span className="text-sm text-ink-muted">Partager</span>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <HexagonIcon icon={<ShieldCheck size={22} aria-hidden="true" />} variant="forest" />
              <span className="text-sm text-ink-muted">Préserver</span>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <HexagonIcon icon={<Calendar size={22} aria-hidden="true" />} size="sm" variant="forest" />
              <span className="text-sm text-ink-muted">Petit</span>
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <HexagonIcon icon={<Mail size={22} aria-hidden="true" />} size="lg" />
              <span className="text-sm text-ink-muted">Grand</span>
            </div>
          </div>
        </section>


        {/* Cards & ImageCards */}
        <section aria-labelledby="cards-heading">
          <SectionHeading eyebrow="Composants" title="Cartes" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card hoverable>
              <h3 className="font-display text-xl text-ink">Carte standard</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Fond blanc, contour fin, ombre discrète. Survolez pour voir l&apos;effet de surélévation.
              </p>
            </Card>
            <ImageCard alt="Formation au rucher" caption="Nos formations" subcaption="Programme 2025-2026" />
            <ImageCard
              alt="Ruchers de l'association"
              caption="Nos ruchers"
              subcaption="Pré Clos & Golf"
              aspect="square"
            />
          </div>
        </section>

        <Divider />

        {/* Formulaire */}
        <section aria-labelledby="form-heading">
          <SectionHeading eyebrow="Composants" title="Champs de formulaire" />
          <Card className="mt-8 max-w-xl">
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              <Input label="Nom complet" placeholder="Jeanne Dupont" hint="Facultatif" />
              <Input label="Adresse e-mail" type="email" placeholder="vous@exemple.fr" required />
              <Input label="Champ en erreur" error="Ce champ est obligatoire." />
              <Textarea label="Message" placeholder="Votre message…" />
              <Button type="submit" variant="primary">
                Envoyer
              </Button>
            </form>
          </Card>
        </section>

        <Divider />

        {/* États */}
        <section aria-labelledby="states-heading">
          <SectionHeading eyebrow="Composants" title="États (chargement, vide, erreur)" />
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <Card>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setShowLoading((v) => !v);
                }}
              >
                {showLoading ? 'Masquer' : 'Afficher'} le loading
              </Button>
              {showLoading && <LoadingState />}
            </Card>
            <Card>
              <EmptyState
                title="Aucun événement à venir"
                description="Revenez bientôt pour consulter le programme."
              />
            </Card>
            <Card>
              <ErrorState
                description="Impossible de charger les données de démonstration."
                onRetry={() => {
                  window.alert('Nouvelle tentative (démo)');
                }}
              />
            </Card>
          </div>
        </section>

        <Divider />

        {/* Accessibilité */}
        <section aria-labelledby="a11y-heading">
          <SectionHeading eyebrow="Qualité" title="Points d'accessibilité vérifiés" />
          <Card className="mt-8">
            <ul className="space-y-2 text-sm text-ink-muted">
              <li className="flex items-start gap-2">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                Contrastes texte/fond vérifiés AA (or foncé #A8741F sur fond clair, blanc sur vert forêt).
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                Focus visible systématique via <code>focus-visible</code> sur tous les éléments interactifs.
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                Navigation clavier complète (lien d&apos;évitement, menu mobile, formulaires).
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-honey-600" aria-hidden="true" />
                Animations désactivées si <code>prefers-reduced-motion</code> est activé.
              </li>
            </ul>
          </Card>
        </section>
      </Container>
    </div>
  );
}

        <Divider />
