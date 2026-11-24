# Migration de contenu — Les Ruches de Buc

**Date :** Novembre 2026 — Source : https://ruchesdebuc.jimdofree.com/

---

## 1. Correspondance Jimdo → Nouveau site

| Rubrique Jimdo | Nouvelle route | Section cible |
|---|---|---|
| Accueil | `/` | Page d'accueil restructurée |
| Les membres du bureau | `/association` | Section "Bureau" |
| Règlement de l'association | `/association` | Section "Documents officiels" |
| Nous rejoindre | `/nous-rejoindre` | Page dédiée |
| Une saison apicole au rucher | `/activites` | Hub activités |
| Activités au Rucher | `/activites` | Section "Activités" |
| Programme de la saison | `/activites` | Section "Programme & formations" |
| Apprendre ruches collectives | `/activites` | Section "Ruches pédagogiques" |
| Ressources documentaires | `/ressources` | Hub ressources |
| Recettes | `/ressources` | Section "Recettes" |
| Un peu de lecture | `/ressources` | Section "Bibliothèque" |
| Guides & Replay | `/ressources` | Section "Guides & Vidéos" |
| Retour en image | `/galerie` | Galerie par saison |
| Espace Adhérents | `/adherents` | Auth future — phase 2 |
| Actualités (protégé) | `/` + `/admin/actualites` | Bloc accueil via admin |
| Retour sur les saisons passées (protégé) | `/association` | Section "Historique" |
| Localiser Nos Ruchers (protégé) | `/association` | Section "Nos ruchers" |
| Supports de formation (protégé) | `/adherents` | Zone réservée membres |
| Botanique du rucher (protégé) | `/adherents` | Zone réservée membres |
| Compte rendu AG (protégé) | `/adherents` | Zone réservée membres |
| Documents administratifs (protégé) | `/adherents` | Zone réservée membres |
| Bibliothèque adhérents (protégé) | `/adherents` | Zone réservée membres |
| Contact (bas de page Jimdo) | `/contact` | Page formulaire dédiée |
| Mentions légales | `/mentions-legales` | ✅ Déjà créée |

---

## 2. Contenu disponible par page cible

### `/` — Accueil
- ✅ Accroche + description association + objectifs (6 missions)
- ✅ Chiffres clés (adhérents, ruchers, fondation)
- ✅ Événements futurs (Fête Abeille 30/05/2027, Forum 05/09/2026)
- ➕ Bloc actualités géré par l'admin

### `/association` — L'association
- ✅ 4 membres du bureau (noms + rôles)
- ✅ Historique saisons 1–7 (chiffres + faits marquants)
- ✅ 2 ruchers (Pré Clos + Golf)
- ✅ 9 partenaires identifiés
- ⚠️ Documents officiels (PDFs à récupérer manuellement)
- ❌ Photos des membres, chiffres saison 4 à clarifier

### `/activites` — Activités
- ✅ Programme : rythme, horaires, lieux, thèmes
- ✅ Journal de bord saisons 2–7 (activités datées)
- ✅ Ruches collectives, Visibee, fiche de visite
- ✅ Ruche pédagogique Cheminée (mars 2021)
- ✅ Analyses de miel CETAM 2022
- ⚠️ Programme 2025-2026 et Planning (PDFs à récupérer)

### `/ressources` — Ressources
- ✅ 2 recettes au miel complètes
- ✅ 6 ouvrages référencés (auteur, ISBN, disponibilité)
- ✅ 2 guides PDF référencés (à récupérer)
- ✅ 3 conférences/replays (GDSAIF 2021 + MOOC)

### `/galerie` — Galerie
- ✅ 16 légendes de moments identifiés
- ❌ Photos (droits d'auteur — à demander à l'association)

### `/nous-rejoindre` — Adhésion
- ✅ Texte d'invitation + formulaire
- ❌ Tarif de cotisation, modalités complètes

### `/adherents` — Espace adhérents
- ❌ Tout le contenu (fourni par l'association)

---

## 3. Décisions de restructuration

**Regroupements :**
1. Les 4 niveaux "Une saison apicole" (hub + 3 sous-pages) → **1 page `/activites`** avec sections
2. Les 3 sous-pages de ressources → **1 page `/ressources`** avec sections
3. "Membres du bureau" + "Règlement" (sous-pages Accueil Jimdo) → **`/association`**
4. "Actualités" (espace protégé Jimdo) → **admin + page d'accueil**
5. "Localiser Nos Ruchers" (espace protégé Jimdo) → **section publique `/association`**

**Nouvelles pages sans équivalent Jimdo :**

| Page | Justification |
|---|---|
| `/contact` | Formulaire Jimdo était dans "Nous rejoindre" |
| `/mentions-legales` | Lien footer Jimdo uniquement |
| `/politique-de-confidentialite` | Lien footer Jimdo uniquement |
| `*` (404) | Inexistant sur Jimdo |
| `/admin/*` | Nouveau — interface de gestion de contenu |

---

## 4. Éléments non migrables automatiquement

| Élément | Raison | Action |
|---|---|---|
| Photos de la galerie | Droits d'auteur | Demander + autorisation à l'association |
| Vidéos YouTube | URLs non récupérables depuis Jimdo | Demander les URLs à l'association |
| PDFs | Binaires non téléchargeables | Récupérer manuellement → `public/documents/` |
| Contenu espace adhérents | Protégé | Association doit fournir |
| Tarif de cotisation | Non publié | Demander à l'association |
| Coordonnées GPS des ruchers | Non publiées | Demander à l'association |

---

## 5. Priorités de migration

**Priorité 1 — Bloquant pour le lancement :**
- [x] Identité de l'association ✅ disponible
- [x] Membres du bureau ✅ disponible (sans photos)
- [x] Objectifs et présentation ✅ disponible
- [x] Programme des formations ✅ disponible
- [ ] Formulaire de contact (backend phase 2)

**Priorité 2 — Important pour l'expérience :**
- [ ] Historique des saisons ✅ disponible
- [ ] Recettes ✅ disponible
- [ ] Bibliothèque / livres ✅ disponible
- [ ] Guides téléchargeables ⚠️ PDFs à récupérer manuellement
- [ ] Galerie ⚠️ photos à demander à l'association

**Priorité 3 — Après lancement :**
- [ ] Tarif de cotisation ❌ à demander
- [ ] Photos du bureau ❌ à demander
- [ ] Contenu espace adhérents ❌ à fournir
- [ ] Carte des ruchers ❌ coordonnées GPS à demander
