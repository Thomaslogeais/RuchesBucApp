# Mise en production — Les Ruches de Buc

Tout est **gratuit**. Quatre services, chacun avec son rôle :

| Service | Rôle | Offre |
|---|---|---|
| **Cloudflare Pages** | Le site (pages, images fixes) + relais vers l'API | Gratuit |
| **Render** | L'API (connexions, admin, données) | Gratuit |
| **Neon** | La base de données PostgreSQL | Gratuit (0,5 Go) |
| **Cloudflare R2** | Les photos et PDF envoyés depuis l'admin | Gratuit (10 Go) |

```
Visiteur ──► https://<projet>.pages.dev ──► pages du site
                       │
                       └── /api/* et /media/* ──(relais + secret)──► Render (API) ──► Neon (base)
                                                                             └──────► R2 (fichiers)
```

Le relais fait que le site et l'API ont **la même adresse** pour le navigateur : sans lui, les
connexions admin et adhérents ne fonctionneraient pas (cookies bloqués entre deux domaines).

> **Limite de l'offre gratuite Render** : l'API s'endort après ~15 minutes sans visite.
> La première requête suivante prend 30 à 60 secondes (le site affiche alors un chargement).
> Les pages et les photos déjà vues restent rapides : elles sont servies par Cloudflare.

---

## Ce qu'il faut préparer (une fois)

Gardez ces valeurs dans un endroit sûr (gestionnaire de mots de passe). **Ne les mettez jamais dans Git.**

### A. Choisir le nom du site Cloudflare
Choisissez maintenant le nom du projet Pages, par exemple `ruches-de-buc`.
L'adresse du site sera **`https://ruches-de-buc.pages.dev`** (notée `SITE_URL` ci-dessous).

### B. Générer les 3 secrets (sur votre PC)
Dans un terminal, depuis `backend/` :
```
.venv\Scripts\python.exe -c "from app.core.security import hash_password; print(hash_password('VOTRE_MOT_DE_PASSE_ADMIN'))"
.venv\Scripts\python.exe -c "from app.core.security import hash_password; print(hash_password('VOTRE_MOT_DE_PASSE_ADHERENTS'))"
.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```
Vous obtenez : `ADMIN_PASSWORD_HASH`, `MEMBER_PASSWORD_HASH` et `PROXY_SHARED_SECRET`.
Choisissez de **vrais** mots de passe (longs), pas ceux de développement.

---

## Étape 1 — Mettre le code sur GitHub
- [ ] Créer un compte GitHub si besoin, puis un dépôt **privé** (ex. `ruches-de-buc`).
- [ ] Pousser le projet :
  ```
  git remote add origin https://github.com/<vous>/ruches-de-buc.git
  git push -u origin main
  ```
- [ ] Vérifier sur GitHub qu'**aucun** fichier `.env`, `.db`, `.log`, ni dossier `public_media/` n'apparaît.

## Étape 2 — Base de données Neon
- [ ] Créer un compte sur **neon.tech** → **Create project**.
  - Nom : `ruches-de-buc` · Région : **AWS Europe Central (Frankfurt)** (proche de Render).
- [ ] Dans **Connection details**, copier la chaîne de connexion (elle commence par `postgresql://`
      et finit par `?sslmode=require`). C'est `DATABASE_URL`.

## Étape 3 — Stockage Cloudflare R2
- [ ] Créer un compte Cloudflare (le même servira pour Pages).
- [ ] **R2 Object Storage** → activer R2 (gratuit, une carte bancaire peut être demandée sans être débitée sous 10 Go).
- [ ] **Create bucket** → nom `ruches-de-buc-fichiers`, emplacement Europe. **Ne pas** activer l'accès public.
      → c'est `R2_BUCKET`.
- [ ] **R2 → Manage API tokens → Create API token** :
  - Permissions : **Object Read & Write** · Limité au bucket `ruches-de-buc-fichiers`.
  - Copier **Access Key ID** (`R2_ACCESS_KEY_ID`) et **Secret Access Key** (`R2_SECRET_ACCESS_KEY`) :
    le secret n'est affiché **qu'une fois**.
- [ ] Noter l'**Account ID** (visible sur la page R2) → `R2_ACCOUNT_ID`.

## Étape 4 — API sur Render
- [ ] Créer un compte sur **render.com** et le relier à GitHub.
- [ ] **New → Blueprint** → choisir le dépôt. Render lit `render.yaml` (à la racine) et propose le service
      `ruches-de-buc-api` en offre **Free**.
- [ ] Remplir les variables demandées :

  | Variable | Valeur |
  |---|---|
  | `DATABASE_URL` | chaîne Neon (étape 2) |
  | `CORS_ORIGINS` | `SITE_URL`, ex. `https://ruches-de-buc.pages.dev` |
  | `ADMIN_PASSWORD_HASH` | étape B |
  | `MEMBER_PASSWORD_HASH` | étape B |
  | `PROXY_SHARED_SECRET` | étape B |
  | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | étape 3 |
  | `SMTP_*`, `CONTACT_RECIPIENT_ADDRESS` | laisser vide pour l'instant (voir « Limites ») |

- [ ] Lancer le déploiement. Au démarrage, le service crée lui-même les tables (`alembic upgrade head`).
      S'il manque une variable obligatoire, **il refuse de démarrer** et le journal (Logs) dit laquelle.
- [ ] Noter l'adresse du service, ex. `https://ruches-de-buc-api.onrender.com` → c'est `API_ORIGIN`.
- [ ] Vérifier : ouvrir `API_ORIGIN/api/health` → doit afficher `"status":"ok"`.
      (Toute autre adresse de l'API répond « Accès refusé » : c'est normal, seul le site peut l'appeler.)

## Étape 5 — Importer le contenu initial (une seule fois, depuis votre PC)
L'offre gratuite de Render n'a pas de terminal : l'import se lance depuis votre PC, directement sur la base Neon.
Dans PowerShell, depuis `backend/` :
```
$env:DATABASE_URL = "<chaîne Neon de l'étape 2>"
.venv\Scripts\python.exe -m app.seed_content
Remove-Item Env:DATABASE_URL
```
- [ ] Le résultat doit indiquer `events: 4`, `resources: 9`, `albums: 8` ajoutés.
      Relancer la commande n'ajoute rien (pas de doublon).

## Étape 6 — Site sur Cloudflare Pages
- [ ] Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → choisir le dépôt.
- [ ] Réglages de build :

  | Réglage | Valeur |
  |---|---|
  | Project name | le nom choisi à l'étape A (ex. `ruches-de-buc`) |
  | Production branch | `main` |
  | Framework preset | `Vite` (ou aucun) |
  | Root directory | `frontend` |
  | Build command | `npm run build` |
  | Build output directory | `dist` |

- [ ] **Variables d'environnement** (onglet *Settings → Variables and Secrets*, environnement **Production**) :

  | Variable | Type | Valeur |
  |---|---|---|
  | `VITE_API_URL` | Texte | `/api` |
  | `VITE_APP_ENV` | Texte | `production` |
  | `VITE_USE_LOCAL_DATA` | Texte | `false` |
  | `VITE_USE_MOCK_CONTACT` | Texte | `false` |
  | `NODE_VERSION` | Texte | `22` |
  | `API_ORIGIN` | Texte | adresse Render de l'étape 4 (sans `/api`) |
  | `PROXY_SHARED_SECRET` | **Secret** | même valeur que sur Render |

- [ ] Lancer le déploiement (ou **Retry deployment** si les variables ont été ajoutées après le premier build).

## Étape 7 — Vérifier en ligne
- [ ] `SITE_URL` s'affiche, avec le logo.
- [ ] La page **Activités** montre le planning (la première fois, l'API peut mettre ~1 minute à se réveiller).
- [ ] `SITE_URL/admin` → connexion avec le **vrai** mot de passe admin.
- [ ] Dans l'admin : envoyer une photo de test, la publier, la voir dans la galerie, puis la supprimer.
- [ ] Ajouter un PDF de test, vérifier son téléchargement, puis le supprimer.

## Étape 8 (facultatif) — Nom de domaine
Si l'association a un nom de domaine (ex. `ruchesdebuc.fr`) :
- [ ] Cloudflare Pages → **Custom domains** → ajouter le domaine et suivre les instructions DNS.
- [ ] Sur Render, mettre `CORS_ORIGINS` à la nouvelle adresse (ex. `https://ruchesdebuc.fr`).

---

## Après la mise en ligne

- **Mises à jour** : chaque `git push` sur `main` redéploie automatiquement le site (Cloudflare) et l'API (Render).
- **Changer un mot de passe** : générer un nouveau hash (étape B), le remplacer dans Render → *Environment*, puis *Save*.
  Les sessions en cours restent valides jusqu'à leur expiration (4 h max pour l'admin).
- **Sauvegardes** : Neon garde un historique de restauration limité sur l'offre gratuite ; les fichiers R2 ne sont pas sauvegardés
  automatiquement. Gardez une copie des PDF importants.

## Limites connues
- **Réveil de l'API** : 30 à 60 s après une période sans visite (offre gratuite Render).
  Pour l'éviter, un service gratuit de surveillance (ex. UptimeRobot) peut appeler `API_ORIGIN/api/health` toutes les 10 minutes.
- **Formulaire de contact** : il n'envoie rien tant qu'un fournisseur d'e-mail (SMTP) n'est pas configuré ; il l'indique clairement aux visiteurs.
- **Mot de passe adhérents partagé** : impossible de retirer l'accès à une seule personne (il faut changer le mot de passe pour tous).
- **Photos** : n'en publier qu'avec l'**accord écrit** des personnes reconnaissables.

## Avant chaque mise en ligne importante
```
cd backend  &&  .venv\Scripts\python.exe -m pytest
cd frontend &&  npm run typecheck && npm run lint && npm run test && npm run build
```
