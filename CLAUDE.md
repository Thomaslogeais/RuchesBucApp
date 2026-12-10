# Règles communes à tous mes projets

Ce fichier décrit la stack et les conventions que mes projets suivent **par défaut**. Respecte-les sans que j'aie à le redemander.

La stack est une **base commune, pas un carcan** : chaque projet a ses besoins, et certains choix peuvent s'en écarter. Une exception est acceptable si elle est **décidée avec moi** et **documentée** dans la section « Ce projet » en fin de fichier (quoi, pourquoi). Si une demande semble exiger autre chose que la stack, explique pourquoi et propose une solution avant d'en sortir.

## Contraintes non négociables

1. **Gratuit** : tout doit tenir dans les offres gratuites, sans carte bancaire si possible. Les seuls coûts acceptés sont le nom de domaine et les frais Stripe sur les ventes.
2. **Rien ne se met en pause** : aucun service qui s'endort ou se suspend faute de visites. Sont donc exclus Render (offre gratuite), Supabase (offre gratuite), Railway, Heroku et tout service qu'il faudrait « réveiller » avec un ping. Pas d'UptimeRobot ni de cron de maintien en vie.
3. **Une seule stack** pour tous les projets (ci-dessous). Pas de nouvelle technologie sans mon accord.

## La stack

| Besoin | Outil |
|---|---|
| Langage | TypeScript partout, en mode strict |
| Interface | React + Vite |
| Hébergement du site et de l'API | Cloudflare Workers, avec les fichiers statiques servis par Workers (static assets) |
| API | Hono, dans le même Worker que le site, sous `/api` |
| Base de données | Cloudflare D1, via Drizzle ORM, avec des migrations versionnées |
| Connexion (si le projet a des comptes) | Better Auth avec ses tables dans D1 : **code à usage unique par e-mail** et **Google**. Pas de mot de passe. |
| Envoi d'e-mails | Un service d'envoi avec une offre gratuite (Resend par exemple), appelé depuis le Worker |
| Fichiers (images envoyées, documents) | Cloudflare R2 |
| Tâches planifiées | Cron Triggers de Workers |
| Paiement | Stripe Checkout + webhook vérifié |
| Code et déploiement | GitHub, avec un déploiement automatique sur Cloudflare à chaque push sur `main` |
| Outil en ligne de commande | `wrangler` ; configuration dans `wrangler.jsonc` |

Avant d'utiliser une bibliothèque ou une commande, vérifie dans sa documentation actuelle comment elle fonctionne sur Cloudflare Workers. Les API changent : ne te fie pas à ta mémoire.

## Limites du plan gratuit à respecter dans le code

- Workers : 100 000 requêtes par jour sur tout le compte, **10 ms de temps CPU par requête** et 50 sous-requêtes par requête. Les fichiers statiques ne comptent pas.
  - Pas de calcul lourd dans une requête : ni traitement d'image, ni génération de PDF, ni boucle sur des milliers de lignes.
  - Pas de hachage de mot de passe, trop coûteux pour la limite de CPU. D'où la connexion par code e-mail et Google.
- D1 : 10 bases, 500 Mo par base, 5 Go au total, 5 millions de lignes lues et 100 000 écrites par jour. Indexe les colonnes filtrées et pagine les listes.
- Pas de serveur qui tourne en continu, pas de WebSocket maintenu, pas de système de fichiers local : tout ce qui doit durer va dans D1 ou R2.

Si une fonctionnalité ne rentre vraiment pas dans ces limites, arrête-toi et propose-moi des options. N'en choisis pas une toi-même.

## Conventions

- Arborescence : `src/client` (React), `src/server` (Hono, auth, logique), `src/db` (schéma Drizzle), `migrations/`.
- Secrets dans `wrangler secret` ; en local dans `.dev.vars`, jamais commité ; un `.dev.vars.example` documenté.
- Ne jamais faire confiance au navigateur pour un prix, un droit d'accès ou un identifiant d'utilisateur : tout est revérifié côté serveur.
- Interface en français, responsive, accessible au clavier.
- `README.md` en français : lancer en local, variables à remplir, déployer.
- Travaille sur une branche, fais des commits petits et clairs, et demande-moi avant de pousser sur `main` ou de toucher à la production.

---

# Ce projet : Les Ruches de Buc

## Contexte

**Les Ruches de Buc** : association loi 1901, apiculture de loisir. Site associatif (**pas une boutique**).
Source officielle de l'ancien site : https://ruchesdebuc.jimdofree.com/

| Champ | Valeur |
|---|---|
| E-mail | bucruches@gmail.com (corrigée par Thomas en décembre 2026 ; l’ancien site affichait ruchesdebuc@gmail.com) |
| N° NAPI | A5068320 |
| Localisation | Buc, 78530, Yvelines, France |
| Affiliations | SIARP, GDSAIF |
| Fondation | Avril 2019 |

Fonctionnalités : pages publiques (accueil avec les 3 dernières actualités publiques, association, activités, ressources, galerie, nous rejoindre, contact, mentions légales, confidentialité), **espace adhérents** en 4 pages (Activités : planning commun public + adhérents, page d’arrivée ; Actualités, Ressources et Galerie : contenu réservé aux adhérents seulement), **administration** (activités, actualités, documents et liens, galerie photos, images des pages, questions fréquentes ; chaque contenu est Public, Adhérents ou Brouillon).

## Exceptions à la stack commune (décidées avec moi)

| Exception | Pourquoi |
|---|---|
| **Pas de Better Auth, pas de comptes, pas de Google** | Aucune identification individuelle n'est nécessaire. |
| **Deux mots de passe partagés** : un pour l'administration, un pour les adhérents (donné à chaque adhérent) | Fonctionnement voulu par l'association. Ils sont stockés comme **secrets Wrangler** et comparés en temps constant, **sans hachage** (pas de calcul coûteux, compatible avec la limite de 10 ms). Longueur minimale : 8 caractères pour les deux (mots de passe existants conservés), risque compensé par le verrouillage. Verrouillage après plusieurs échecs, stocké dans D1. Sessions par cookie HttpOnly + jeton CSRF pour les écritures. |
| **Photos traitées dans le navigateur de l'admin** avant l'envoi | Le Worker ne peut pas traiter d'image (CPU). Le navigateur redimensionne, crée la miniature, corrige l'orientation et **supprime les métadonnées (GPS)** ; le serveur revérifie type et taille. |
| **Nom de domaine `lesruchesdebuc.fr`** (acheté chez OVH, DNS gérés par Cloudflare) | Relié au Worker par `routes` dans `wrangler.jsonc` ; `www.` redirigé vers `lesruchesdebuc.fr` par une règle de redirection de la zone ; l'adresse `*.workers.dev` reste active. Tant que le domaine n'est pas vérifié chez Resend, Resend ne peut envoyer qu'à l'adresse du compte Resend. |

## Règles absolues sur le contenu

- ❌ **Ne jamais inventer de données sur l'association.** Données officielles uniquement dans `src/client/data/association.ts` et les autres fichiers de `src/client/data/`.
- ❌ Ne jamais committer `.dev.vars`, `.env` ou un secret ; aucun secret dans le code.
- ❌ Ne pas modifier inutilement les fichiers existants.
- ❌ Photos : jamais publiées sans **accord écrit** des personnes reconnaissables (statut « en attente » par défaut).
- ❌ Photos des membres du bureau : à demander avec accord individuel.
- ⚠️ Partenaires avec `publicMention: false` : ne pas afficher publiquement sans accord.
- ⚠️ Saison 4 : `dataReliability: 'conflicting'`, chiffres à clarifier avec l'association.
- ⚠️ Documents : un PDF n'est proposé au téléchargement que s'il est réellement présent dans R2.

## Conventions de code propres au projet

- Nommage : composants PascalCase, hooks `useXxx`, constantes SCREAMING_SNAKE_CASE.
- Langue : code en anglais, interface en français.
- TypeScript strict, `any` interdit, `import type` pour les types.
- React : composants fonctionnels, exports nommés, HTML5 sémantique + aria.
- Imports internes avec l'alias `@/`.

## Références

`references/` : `content-audit.md` (audit du site Jimdo), `content-migration.md` (correspondance des rubriques), `missing-content.md` (contenus à demander à l'association), logo original.
