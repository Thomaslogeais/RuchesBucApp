import { CATEGORY_LABELS } from '@/components/sections/activities/categoryLabels';
import { ASSOCIATION_ACTIVITIES } from '@/data/activities';
import { APIARY_CALENDAR } from '@/data/apiary-calendar';
import { MISSIONS, OPERATING_ITEMS, TIMELINE } from '@/data/association-page';
import { BUREAU_MEMBERS } from '@/data/bureau';
import { MEMBERSHIP_FAQ, MEMBERSHIP_STEPS } from '@/data/membership';
import { PUBLIC_PARTNERS } from '@/data/partners';
import { RECIPES } from '@/data/recipes';
import { formatEventWhen } from '@/features/activities/eventUtils';
import type { AssociationEvent } from '@/types/events';
import type { GalleryAlbum } from '@/types/gallery';
import type { Resource } from '@/types/resources';

export const SEARCH_GROUPS = ['Pages du site', 'Activités', 'Documents et liens', 'Galerie', 'Recettes'] as const;
export type SearchGroup = (typeof SEARCH_GROUPS)[number];

export interface SearchEntry {
  group: SearchGroup;
  title: string;
  /** Petite ligne sous le titre (date, page…) */
  detail?: string;
  /** Texte cherché en plus du titre, non affiché */
  text: string;
  /** Lien interne (avec ancre éventuelle) ou adresse externe */
  to: string;
  external?: boolean;
}

/** Minuscules, sans accents : « Récolte » et « recolte » se trouvent l'un l'autre. */
export function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/**
 * Garde les contenus qui contiennent tous les mots tapés (début ou milieu de mot),
 * ceux dont le titre correspond en premier. Les mots d'une lettre (« l' », « à ») sont ignorés.
 */
export function searchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = normalize(query).split(/[^a-z0-9]+/).filter((word) => word.length >= 2);
  if (words.length === 0) return [];
  return entries
    .map((entry) => {
      const title = normalize(entry.title);
      const all = `${title} ${normalize(entry.detail ?? '')} ${normalize(entry.text)}`;
      if (!words.every((word) => all.includes(word))) return null;
      return { entry, score: words.filter((word) => title.includes(word)).length };
    })
    .filter((match) => match !== null)
    .sort((a, b) => b.score - a.score)
    .map((match) => match.entry);
}

const page = (title: string, to: string, text: string, detail?: string): SearchEntry => ({
  group: 'Pages du site',
  title,
  detail,
  text,
  to,
});
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' ');

/** Pages et parties de pages, avec le texte réellement affiché quand il vient de src/client/data. */
export const SITE_ENTRIES: SearchEntry[] = [
  page('Accueil', '/', 'accueil association apicole Buc ruches abeilles'),
  page('L’association', '/association', 'association présentation'),
  page('Histoire', '/association#section-histoire', 'histoire création fondation', 'L’association'),
  page('Missions', '/association#section-missions', join(...MISSIONS.map((m) => join(m.title, m.description))), 'L’association'),
  page(
    'Fonctionnement',
    '/association#section-fonctionnement',
    join(...OPERATING_ITEMS.map((o) => join(o.title, o.description))),
    'L’association',
  ),
  page('Dates clés', '/association#section-dates', join(...TIMELINE.map((t) => join(t.date, t.label, t.description))), 'L’association'),
  page(
    'Le bureau',
    '/association#section-bureau',
    join('bureau', ...BUREAU_MEMBERS.map((b) => join(b.firstName, b.lastName, b.role))),
    'L’association',
  ),
  page('Partenaires', '/association#section-partenaires', join(...PUBLIC_PARTNERS.map((p) => join(p.name, p.role))), 'L’association'),
  page('Activités', '/activites', 'activités programme'),
  page(
    'Nos activités',
    '/activites#section-activites',
    join(...ASSOCIATION_ACTIVITIES.map((a) => join(a.title, a.description))),
    'Activités',
  ),
  page('Prochains rendez-vous', '/activites#section-rendez-vous', 'rendez-vous agenda calendrier événements', 'Activités'),
  page(
    'Calendrier apicole',
    '/activites#section-calendrier',
    join('saisons', ...APIARY_CALENDAR.map((s) => join(s.label, s.months, ...s.works.map((w) => join(w.label, w.description))))),
    'Activités',
  ),
  page('Ressources', '/ressources', 'ressources documents livres vidéos liens recettes'),
  page('Galerie', '/galerie', 'galerie photos albums images'),
  page('Nous rejoindre', '/nous-rejoindre', 'nous rejoindre adhérer adhésion inscription devenir membre'),
  ...MEMBERSHIP_FAQ.map((f) => page(f.question, '/nous-rejoindre#section-questions', f.answer, 'Questions fréquentes')),
  page(
    'Adhérer',
    '/nous-rejoindre#section-demande',
    join('adhésion demande', ...MEMBERSHIP_STEPS.map((s) => join(s.title, s.description))),
    'Nous rejoindre',
  ),
  page('Contact', '/contact', 'contact écrire message e-mail question'),
  page('Espace adhérents', '/adherents', 'espace adhérents membres connexion documents réservés'),
  page('Mentions légales', '/mentions-legales', 'mentions légales éditeur hébergeur'),
  page('Politique de confidentialité', '/politique-de-confidentialite', 'confidentialité données personnelles RGPD cookies'),
  ...RECIPES.map((r) => ({
    group: 'Recettes' as const,
    title: r.title,
    detail: r.author,
    text: join(...r.ingredients, r.notes),
    to: `/ressources/recettes/${r.id}`,
  })),
];

/** Contenus publics chargés depuis l'API (activités, documents et liens, albums). */
export function contentEntries(events: AssociationEvent[], resources: Resource[], albums: GalleryAlbum[]): SearchEntry[] {
  return [
    ...events.map((e) => ({
      group: 'Activités' as const,
      title: e.title,
      detail: formatEventWhen(e),
      text: join(e.description, e.location, CATEGORY_LABELS[e.category]),
      to: '/activites#section-rendez-vous',
    })),
    ...resources.map((r) => ({
      group: 'Documents et liens' as const,
      title: r.title,
      detail: r.creator,
      text: join(r.description),
      to: r.externalUrl ?? r.fileUrl ?? '/ressources',
      external: Boolean(r.externalUrl ?? r.fileUrl),
    })),
    ...albums.map((a) => ({
      group: 'Galerie' as const,
      title: a.title,
      detail: a.season,
      text: a.description,
      to: `/galerie/${encodeURIComponent(a.id)}`,
    })),
  ];
}
