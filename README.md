# Les Ruches de Buc — Site associatif

Site internet de l'association apicole **Les Ruches de Buc** (Association Loi 1901, Buc 78530, Yvelines).

> Modernisation du site existant : https://ruchesdebuc.jimdofree.com/

---

## Prérequis

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

---

## Installation

```bash
# 1. Cloner le dépôt
git clone <url-du-depot>
cd les-ruches-de-buc

# 2. Aller dans le dossier frontend
cd frontend

# 3. Installer les dépendances
npm install

# 4. Copier et remplir les variables d'environnement
cp .env.example .env
# Ouvrir .env et définir VITE_ADMIN_PASSWORD
```

---

## Lancement

```bash
# Depuis frontend/
npm run dev
```

Ouvre http://localhost:5173

---

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Build de production (`dist/`) |
| `npm run preview` | Prévisualiser le build |
| `npm run typecheck` | Vérification TypeScript (sans build) |
| `npm run lint` | Linting ESLint (zéro warning) |
| `npm run lint:fix` | Linting avec correction automatique |
| `npm run format` | Formatage Prettier |
| `npm run format:check` | Vérification Prettier |
| `npm run test` | Tests unitaires (Vitest, run once) |
| `npm run test:watch` | Tests en mode watch |
| `npm run test:ui` | Interface Vitest UI |
| `npm run test:coverage` | Rapport de couverture |

---

## Interface d'administration

Accessible sur `/admin` avec le mot de passe défini dans `VITE_ADMIN_PASSWORD`.

> ⚠️ **Phase 1** : Authentification côté client uniquement (temporaire).
> À remplacer par une auth JWT via le backend FastAPI en phase 2.

---

## Stack technique

**Frontend** : React 18 + TypeScript 5 (strict) + Vite 6 + Tailwind CSS 3
+ React Router 6 + Lucide React + Motion + Vitest + ESLint 9 + Prettier 3

**Backend** (phase 2) : Python + FastAPI + SQLAlchemy + SQLite/PostgreSQL

---

## Structure du projet

```
frontend/src/
├── components/     # UI, layout, sections
├── pages/          # Pages publiques + admin/
├── features/       # Logique par domaine (admin)
├── hooks/          # Hooks React partagés
├── data/           # Données statiques de l'association
├── types/          # Types TypeScript
├── services/       # Couche API (vide en phase 1)
├── utils/          # Utilitaires
└── styles/         # CSS global Tailwind
```

---

## Conventions

- Composants fonctionnels React en PascalCase
- Code en anglais, UI en français
- TypeScript strict — `any` interdit
- Alias `@/` pour les imports internes
- Données officielles uniquement (pas d'invention)

Voir [CLAUDE.md](./CLAUDE.md) pour la documentation complète du projet.

---

## Licence

Usage interne — Association Les Ruches de Buc © 2019–2025
