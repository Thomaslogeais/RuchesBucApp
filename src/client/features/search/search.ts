import { CATEGORY_LABELS } from '@/components/sections/activities/categoryLabels';
import { ASSOCIATION_ACTIVITIES } from '@/data/activities';
import { APIARY_CALENDAR } from '@/data/apiary-calendar';
import { MISSIONS, OPERATING_ITEMS, TIMELINE } from '@/data/association-page';
import { BUREAU_MEMBERS } from '@/data/bureau';
import { MEMBERSHIP_STEPS } from '@/data/membership';
import type { FaqItem } from '@/services/faqService';
import { PUBLIC_PARTNERS } from '@/data/partners';
import { RECIPES } from '@/data/recipes';
import { formatEventWhen } from '@/features/activities/eventUtils';
import type { AssociationEvent } from '@/types/events';
import type { GalleryAlbum } from '@/types/gallery';
import type { Resource } from '@/types/resources';

// Contenus précis d'abord ; les pages, qui ne contiennent souvent le mot que dans leur texte, en dernier
export const SEARCH_GROUPS = ['Activités', 'Documents et liens', 'Galerie', 'Recettes', 'Pages du site'] as const;
export type SearchGroup = (typeof SEARCH_GROUPS)[number];

export interface SearchEntry {
  group: SearchGroup;
  title: string;
  /** Petite ligne sous le titre (date, page…) */
  detail?: string;
  /** Texte de la page cherché en plus du titre ; un extrait peut être affiché */
  text: string;
  /** Mots-clés cherchés mais jamais affichés (pages dont le texte n'est pas dans src/client/data) */
  keywords?: string;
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
      const all = `${title} ${normalize(entry.detail ?? '')} ${normalize(entry.text)} ${normalize(entry.keywords ?? '')}`;
      if (!words.every((word) => all.includes(word))) return null;
      return { entry, score: words.filter((word) => title.includes(word)).length };
    })
    .filter((match) => match !== null)
    .sort((a, b) => b.score - a.score)
    .map((match) => match.entry);
}

/**
 * Bout de texte autour du premier mot trouvé (« …l'extraction du miel… »), quand le titre ne le contient pas :
 * montre pourquoi le résultat est proposé. Sans mot trouvé dans le texte : undefined.
 */
export function excerpt(entry: SearchEntry, query: string): string | undefined {
  const words = normalize(query).split(/[^a-z0-9]+/).filter((word) => word.length >= 2);
  const title = normalize(entry.title);
  if (words.length === 0 || words.some((word) => title.includes(word))) return undefined;
  // normalize garde la longueur d'un texte français (é → e) : les positions correspondent au texte d'origine
  const text = normalize(entry.text);
  const at = Math.min(...words.map((word) => text.indexOf(word)).filter((i) => i >= 0));
  if (!Number.isFinite(at)) return undefined;
  const start = Math.max(0, entry.text.lastIndexOf(' ', Math.max(0, at - 40)) + 1);
  const end = entry.text.indexOf(' ', at + 60);
  return `${start > 0 ? '…' : ''}${entry.text.slice(start, end < 0 ? undefined : end)}${end < 0 ? '' : '…'}`;
}

const page = (title: string, to: string, text: string, detail?: string): SearchEntry => ({
  group: 'Pages du site',
  title,
  detail,
  text,
  to,
});
/** Page trouvée par des mots-clés choisis à la main (aucun extrait affiché) */
const pageByKeywords = (title: string, to: string, keywords: string, detail?: string): SearchEntry => ({
  ...page(title, to, '', detail),
  keywords,
});
// « · » sépare les éléments pour que les extraits restent lisibles
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

/** Pages et parties de pages, avec le texte réellement affiché quand il vient de src/client/data. */
export const SITE_ENTRIES: SearchEntry[] = [
  pageByKeywords('Accueil', '/', 'accueil association apicole Buc ruches abeilles'),
  pageByKeywords('L’association', '/association', 'association présentation'),
  pageByKeywords('Histoire', '/association#section-histoire', 'histoire création fondation', 'L’association'),
  page('Missions', '/association#section-missions', join(...MISSIONS.map((m) => join(m.title, m.description))), 'L’association'),
  page(
    'Fonctionnement',
    '/association#section-fonctionnement',
    join(...OPERATING_ITEMS.map((o) => join(o.title, o.description))),
    'L’association',
  ),
  {
    ...page('Dates clés', '/association#section-dates', join(...TIMELINE.map((t) => join(t.label, t.description))), 'L’association'),
    keywords: TIMELINE.map((t) => t.date).join(' '), // « 2019 » trouve la page sans afficher « 2019-07-21 »
  },
  page(
    'Le bureau',
    '/association#section-bureau',
    join(...BUREAU_MEMBERS.map((b) => join(b.firstName, b.lastName, b.role))),
    'L’association',
  ),
  page('Partenaires', '/association#section-partenaires', join(...PUBLIC_PARTNERS.map((p) => join(p.name, p.role))), 'L’association'),
  pageByKeywords('Activités', '/activites', 'activités programme'),
  page(
    'Nos activités',
    '/activites#section-activites',
    join(...ASSOCIATION_ACTIVITIES.map((a) => join(a.title, a.description))),
    'Activités',
  ),
  pageByKeywords('Prochains rendez-vous', '/activites#section-rendez-vous', 'rendez-vous agenda calendrier événements', 'Activités'),
  {
    ...page(
      'Calendrier apicole',
      '/activites#section-calendrier',
      join(...APIARY_CALENDAR.map((s) => join(s.label, s.months, ...s.works.map((w) => join(w.label, w.description))))),
      'Activités',
    ),
    keywords: 'saisons',
  },
  pageByKeywords('Ressources', '/ressources', 'ressources documents livres vidéos liens recettes'),
  pageByKeywords('Galerie', '/galerie', 'galerie photos albums images'),
  pageByKeywords('Nous rejoindre', '/nous-rejoindre', 'nous rejoindre adhérer adhésion inscription devenir membre'),
  {
    ...page('Adhérer', '/nous-rejoindre#section-demande', join(...MEMBERSHIP_STEPS.map((s) => join(s.title, s.description))), 'Nous rejoindre'),
    keywords: 'adhésion demande',
  },
  pageByKeywords('Contact', '/contact', 'contact écrire message e-mail question'),
  pageByKeywords('Espace adhérents', '/adherents', 'espace adhérents membres connexion documents réservés'),
  pageByKeywords('Mentions légales', '/mentions-legales', 'mentions légales éditeur hébergeur'),
  pageByKeywords('Politique de confidentialité', '/politique-de-confidentialite', 'confidentialité données personnelles RGPD cookies'),
  ...RECIPES.map((r) => ({
    group: 'Recettes' as const,
    title: r.title,
    detail: r.author,
    text: join(...r.ingredients, r.notes),
    to: `/ressources/recettes/${r.id}`,
  })),
];

/** Contenus publics chargés depuis l'API (activités, documents et liens, albums, questions fréquentes). */
export function contentEntries(
  events: AssociationEvent[],
  resources: Resource[],
  albums: GalleryAlbum[],
  faq: FaqItem[] = [],
): SearchEntry[] {
  return [
    ...faq.map((f) => page(f.question, '/nous-rejoindre#section-questions', f.answer, 'Questions fréquentes')),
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
