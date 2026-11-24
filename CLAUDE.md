# CLAUDE.md — Les Ruches de Buc

Fichier de référence pour les agents IA travaillant sur ce projet.
Lire entièrement avant toute intervention.

---

## 1. Contexte

**Les Ruches de Buc** — Association Loi 1901, apiculture de loisir.
Site associatif (pas une boutique). Source officielle : https://ruchesdebuc.jimdofree.com/

| Champ | Valeur |
|---|---|
| Email | ruchesdebuc@gmail.com |
| N° NAPI | A5068320 |
| Localisation | Buc, 78530, Yvelines, France |
| Affiliations | SIARP, GDSAIF |
| Fondation | Avril 2019 |

---

## 2. Architecture

```
les-ruches-de-buc/
├── frontend/src/
│   ├── components/ui/        # Composants réutilisables
│   ├── components/layout/    # Header, Footer, Layout, AdminLayout
│   ├── components/sections/  # Blocs de pages
│   ├── pages/                # Pages publiques
│   ├── pages/admin/          # Pages administration
│   ├── features/admin/       # ProtectedRoute, hooks admin
│   ├── hooks/                # Hooks partagés
│   ├── services/             # Couche API (vide phase 1)
│   ├── data/                 # Données statiques
│   ├── types/                # Types TypeScript
│   ├── utils/
│   ├── styles/
│   ├── App.tsx               # Routeur
│   └── main.tsx
├── references/
├── CLAUDE.md
├── README.md
└── .gitignore
```

---

## 3. Stack

React 18 + TypeScript 5 strict + Vite 6 + Tailwind CSS 3 + React Router 6
Lucide React + Motion + Vitest 2 + Testing Library + ESLint 9 + Prettier 3
Backend (phase 2) : Python + FastAPI + SQLAlchemy + SQLite/PostgreSQL

---

## 4. Routes publiques

`/` `/association` `/activites` `/ressources` `/galerie`
`/nous-rejoindre` `/contact` `/adherents` `/mentions-legales`
`/politique-de-confidentialite` `*` (404)

## Routes admin (toutes protégées sauf `/admin`)

`/admin` (login) `/admin/dashboard` `/admin/actualites`
`/admin/evenements` `/admin/galerie` `/admin/documents` `/admin/bureau`

---

## 5. Conventions

**Nommage** : composants PascalCase, hooks `useXxx`, constantes SCREAMING_SNAKE_CASE
**Langue** : code en anglais, UI en français
**TypeScript** : strict total, `any` interdit, `import type` pour les types
**React** : composants fonctionnels, exports nommés, HTML5 sémantique + aria
**Imports** : alias `@/` obligatoire pour les imports internes

---

## 6. Contraintes absolues

- ❌ Ne jamais inventer des données sur l'association
- ❌ Ne jamais committer `.env`
- ❌ Ne jamais stocker de secrets dans le code
- ❌ Ne pas modifier inutilement les fichiers existants
- ✅ Données officielles uniquement dans `src/data/association.ts`

---

## 7. Auth admin

**Phase 1 (temporaire)** : `VITE_ADMIN_PASSWORD` comparé côté client, session dans
`sessionStorage`. Hook `useAdminAuth`, guard `ProtectedRoute`.
⚠️ Mot de passe visible dans le bundle JS. Ne pas protéger données sensibles.

**Phase 2** : JWT via FastAPI + cookies httpOnly.

---

## 8. Commandes (depuis `frontend/`)

```bash
npm install && npm run dev      # Installation + dev
npm run typecheck               # TypeScript strict
npm run lint                    # ESLint (0 warning)
npm run format                  # Prettier
npm run test                    # Vitest
npm run build                   # Build production
```

---

## 9. Variables d'environnement

| Variable | Description |
|---|---|
| `VITE_APP_ENV` | `development` ou `production` |
| `VITE_ADMIN_PASSWORD` | ⚠️ Mot de passe admin temporaire |
| `VITE_API_URL` | URL backend FastAPI (phase 2) |

---

## 10. Roadmap

**Phase 1 ✅** : Architecture, routes, layout, pages temp, auth admin basique, tests, lint
**Phase 1b ✅** : Audit de contenu Jimdo, migration de contenu, types TypeScript, données statiques
**Phase 2** : Design final, contenu réel intégré dans les pages, backend FastAPI, auth JWT, CRUD admin, upload
**Phase 3** : Espace adhérents, déploiement, CI/CD

---

## 11. Contenu et données (Phase 1b)

### Fichiers de référence (`references/`)
| Fichier | Contenu |
|---|---|
| `content-audit.md` | Audit complet du site Jimdo — contenu extrait rubrique par rubrique |
| `content-migration.md` | Correspondance Jimdo → nouvelle navigation + priorités |
| `missing-content.md` | Liste de tout ce qui est à demander à l'association |

### Fichiers de données (`src/data/`)
| Fichier | Exporte | Statut |
|---|---|---|
| `association.ts` | `ASSOCIATION_INFO`, `ASSOCIATION_GOALS` | ✅ |
| `apiary.ts` | `APIARIES` | ✅ |
| `bureau.ts` | `BUREAU_MEMBERS` | ✅ — sans photos |
| `seasons.ts` | `SEASONS`, `getLatestSeason()` | ✅ — S1 à S7 |
| `partners.ts` | `PARTNERS`, `PUBLIC_PARTNERS`, `AFFILIATIONS` | ✅ — 9 partenaires |
| `recipes.ts` | `RECIPES` | ✅ — 2 recettes |
| `library.ts` | `BOOKS`, `LEARNING_RESOURCES` | ✅ — 6 livres + 5 ressources |
| `events.ts` | `PUBLIC_EVENTS`, `UPCOMING_EVENTS`, `RECURRING_EVENTS` | ✅ |
| `gallery.ts` | `GALLERY_MOMENTS`, `getMomentsBySeason()`, `GALLERY_SEASONS` | ✅ — légendes seules |
| `documents.ts` | `PUBLIC_DOCUMENTS`, `AVAILABLE_DOCUMENTS` | ✅ — 12 docs (available: false) |
| `navigation.ts` | `PUBLIC_NAV_LINKS`, `FOOTER_LEGAL_LINKS`, `ADMIN_NAV_ITEMS` | ✅ |

### Types TypeScript (`src/types/`)
| Fichier | Types |
|---|---|
| `index.ts` | `NavLink`, `PageMeta`, `AssociationInfo`, `Apiarysite` |
| `admin.ts` | `Article`, `CalendarEvent`, `GalleryItem`, `Document`, `BureauMember`, `AdminAuthState`, `AdminNavItem` |
| `content.ts` | `Apiary`, `Season`, `BureauMemberPublic`, `Partner`, `Recipe`, `Book`, `LearningResource`, `PublicEvent`, `GalleryMoment`, `PublicDocument` |

### Règles sur les données
- ❌ `available: false` sur tous les documents → PDFs à récupérer manuellement depuis Jimdo
- ❌ `imageUrl` absent sur tous les `GalleryMoment` → photos à demander avec autorisation
- ❌ `photoUrl` absent sur tous les `BureauMemberPublic` → photos à demander avec accord individuel
- ⚠️ Saison 4 : `dataReliability: 'conflicting'` → chiffres à clarifier avec l'association
- ⚠️ Partenaires avec `publicMention: false` → ne pas afficher publiquement sans accord
