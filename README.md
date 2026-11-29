# Les Ruches de Buc — Site associatif

Site de l'association apicole **Les Ruches de Buc** (association loi 1901, Buc 78530, Yvelines) :
pages publiques, espace adhérents et administration du contenu.

Tout tourne sur **Cloudflare**, dans les offres gratuites, sans serveur qui s'endort :

| Partie | Outil |
|---|---|
| Site (React + Vite) et API (Hono) | un seul **Cloudflare Worker** (`src/client`, `src/server`) |
| Base de données | **Cloudflare D1** via Drizzle (`src/db/schema.ts`, `migrations/`) |
| Photos et PDF | **Cloudflare R2** (bucket `ruches-de-buc-fichiers`) |
| E-mails des formulaires | **Resend** (facultatif) |

Les règles du projet (stack, contraintes, règles sur le contenu) sont dans [`CLAUDE.md`](CLAUDE.md).

---

## Lancer en local

Prérequis : **Node.js 20 ou plus**.

```powershell
npm install
copy .dev.vars.example .dev.vars        # puis remplir les mots de passe (voir ci-dessous)
npm run db:migrate:local                 # crée les tables dans la base D1 locale
npm run dev                              # site + API sur http://localhost:5173
```

- Site : http://localhost:5173
- Administration : http://localhost:5173/admin (mot de passe `ADMIN_PASSWORD` de `.dev.vars`)
- Espace adhérents : http://localhost:5173/adherents (mot de passe `MEMBER_PASSWORD`)

La base D1 et le stockage R2 locaux sont simulés dans le dossier `.wrangler/` (jamais commité).
Pour repartir de zéro : supprimer `.wrangler/state`, puis relancer `npm run db:migrate:local`.

### Commandes utiles

| Commande | Rôle |
|---|---|
| `npm run dev` | Site + API en local |
| `npm run test` | Tous les tests (site dans jsdom, API dans le vrai moteur Workers) |
| `npm run typecheck` | Vérification TypeScript (site, Worker, outillage) |
| `npm run lint` | ESLint, zéro avertissement toléré |
| `npm run build` | Construction du site et du Worker dans `dist/` |
| `npm run cf-typegen` | Régénère les types des bindings (`worker-configuration.d.ts`) après un changement de `wrangler.jsonc` |
| `npm run db:generate` | Crée une migration SQL après une modification de `src/db/schema.ts` |
| `npm run db:migrate:local` / `db:migrate:remote` | Applique les migrations à la base locale / de production |

---

## Variables à remplir

Secrets : en local dans **`.dev.vars`** (jamais commité, modèle : `.dev.vars.example`) ;
en production avec **`npx wrangler secret put NOM`** (ou le tableau de bord Cloudflare).

| Nom | Type | Rôle |
|---|---|---|
| `ADMIN_PASSWORD` | secret | Mot de passe de l'administration. **8 caractères minimum** (plus long recommandé), sinon la connexion est désactivée. |
| `MEMBER_PASSWORD` | secret | Mot de passe partagé de l'espace adhérents, choisi par l'association. **8 caractères minimum.** |
| `RESEND_API_KEY` | secret | Clé Resend. Vide : les formulaires répondent « service non configuré ». |
| `CONTACT_RECIPIENT_ADDRESS` | variable (`wrangler.jsonc`) | Adresse qui reçoit les messages des formulaires. |
| `CONTACT_FROM_ADDRESS` | variable (`wrangler.jsonc`) | Expéditeur des e-mails (doit être autorisé par Resend). |

Changer un mot de passe (secret) déconnecte automatiquement toutes les sessions ouvertes avec l'ancien.

---

## Déployer

Le déploiement est **automatique** : chaque push sur `main` est construit et publié par Cloudflare (Workers Builds).

Réglages du Worker dans Cloudflare (Workers & Pages → `ruches-de-buc` → Settings → Builds) :

| Réglage | Valeur |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | *(vide : racine du dépôt)* |

Une modification du schéma de base de données demande en plus, une fois :
`npm run db:migrate:remote` (avec `npx wrangler login` au préalable).

Déploiement manuel possible : `npm run deploy`.

---

## Arborescence

```
src/
  client/      Site React (pages, composants, services d'appel à l'API)
  server/      Worker Hono : API publique, connexion, espace adhérents, administration, médias
  db/          Schéma Drizzle de la base D1
migrations/    Migrations SQL versionnées (générées par drizzle-kit)
public/        Fichiers statiques (logo, images par défaut, en-têtes HTTP)
references/    Audit du contenu de l'ancien site
legacy-pages-redirect/  Redirection de l'ancienne adresse ruches-de-buc.pages.dev vers le site
```
