# Nagummy : site pilote

Site de pré-lancement de Nagummy. Son objectif est de collecter des inscriptions à la liste d'attente du pilote (février 2027).

- **Framework** : [Astro](https://astro.build) 7, site 100 % statique. Le JavaScript côté client se limite au carrousel, aux accordéons, au formulaire et aux apparitions au scroll.
- **Contenu** : fichiers JSON et Markdown dans `src/content/` (Content Collections d'Astro), éditables via **Decap CMS** sur `/admin`.
- **Hébergement** : Netlify, avec déploiement continu depuis GitHub.
- **Liste d'attente** : Brevo, via une Netlify Function avec double opt-in. La clé API reste côté serveur.

---

## 1. Installation et lancement en local

Prérequis : Node.js 22 ou plus récent.

```bash
npm install
```

```bash
npm run dev
```

Le site est alors servi sur http://localhost:4321.

Autres commandes :

| Commande | Effet |
|---|---|
| `npm run build` | Génère le site dans `dist/` |
| `npm run preview` | Sert la version générée |
| `npm run check` | Vérifie les types et les composants |
| `npm run cms` | Lance le serveur local de Decap CMS (voir §4) |
| `node scripts/og-image.mjs` | Régénère l'image de partage `public/og-image.png` |

Pour tester le formulaire en local avec la vraie fonction, utiliser la CLI Netlify (`npx netlify dev`) avec les variables d'environnement du §3.

---

## 2. Déploiement sur Netlify

1. Sur Netlify : **Add new site > Import an existing project**, puis choisir le dépôt GitHub.
2. Les réglages sont lus dans `netlify.toml` : commande `npm run build`, dossier `dist`, fonctions dans `netlify/functions`.
3. Ajouter les variables d'environnement du §3 (**Site configuration > Environment variables**).
4. Chaque push sur `main` déclenche un déploiement. Chaque pull request génère une prévisualisation.

L'URL du site (pour le sitemap, les balises canoniques et Open Graph) est fournie automatiquement par Netlify (variable `URL`). Pour la forcer, définir `SITE_URL`.

---

## 3. Liste d'attente (Brevo)

### Configuration dans Brevo

1. **Contacts > Listes** : créer une liste « Liste d'attente pilote » et noter son identifiant numérique.
2. **Campagnes > Modèles** : créer un modèle d'e-mail de confirmation contenant le lien `{{ doubleoptin }}` et noter son identifiant.
3. **Paramètres > SMTP & API > Clés API** : créer une clé.

### Variables d'environnement (Netlify)

| Variable | Exemple | Rôle |
|---|---|---|
| `BREVO_API_KEY` | `xkeysib-…` | Clé API (secrète) |
| `BREVO_LIST_ID` | `3` | Liste qui reçoit les inscrits confirmés |
| `BREVO_DOI_TEMPLATE_ID` | `7` | Modèle de l'e-mail de double opt-in |
| `BREVO_REDIRECT_URL` | `https://mira-health.fr/inscription-confirmee/` | Page affichée après le clic de confirmation (facultatif) |

Voir `.env.example`. Ne jamais commiter de vraie clé.

### Fonctionnement

- Le formulaire (`src/components/Waitlist.astro`, `src/scripts/waitlist.ts`) envoie l'e-mail à `/api/waitlist`.
- La fonction `netlify/functions/waitlist.mts` vérifie la saisie et le consentement, puis appelle `POST /v3/contacts/doubleOptinConfirmation` de Brevo. Brevo envoie l'e-mail de confirmation, et le contact rejoint la liste après le clic.
- **Anti-spam** : champ piège invisible (`website`), contrôle de l'origine, limitation de fréquence par IP (règle Netlify de 5 requêtes par minute, plus un garde-fou en mémoire).
- **États gérés** : erreur de saisie, envoi en cours, succès (« Merci, votre inscription est confirmée. »), erreur réseau, trop de tentatives. Sans JavaScript, le formulaire fonctionne aussi : il redirige vers `/inscription/merci/` ou `/inscription/erreur/`.
- Une adresse déjà inscrite reçoit la même réponse de succès, pour ne pas révéler qui est inscrit.
- Seule l'adresse e-mail est collectée. Aucune donnée de santé.

**Solution de repli** : si Brevo n'est pas prêt, la fonction répond `503 not_configured` et le visiteur voit le message d'erreur réseau. Pour passer à Netlify Forms, ajouter `data-netlify="true"` et `netlify-honeypot="website"` sur le `<form>`, retirer `action="/api/waitlist"`, et adapter `fetch` dans `waitlist.ts` pour envoyer `form-name` en `application/x-www-form-urlencoded` vers `/`.

---

## 4. Contenu et CMS (`/admin`)

### Où est le contenu

| Fichier | Contenu |
|---|---|
| `src/content/site/settings.json` | Prix, date du pilote, e-mail de contact, réseaux sociaux, menu, SEO, mention de prévention |
| `src/content/site/home.json` | Tous les textes de la page d'accueil, section par section : carrousel, « Le saviez-vous ? », « Pourquoi analyser », fiche produit, parcours, science, FAQ, formulaire |
| `src/content/legal/*.md` | Mentions légales, politique de confidentialité, politique de cookies |
| `src/assets/uploads/` | Images envoyées depuis le CMS, optimisées automatiquement en AVIF et WebP |

Les schémas (`src/content.config.ts`) valident le contenu à chaque build. Une faute de structure fait échouer le déploiement au lieu de casser le site en ligne.

### Conventions d'écriture

- **Emplacements à compléter** : un texte entre crochets, par exemple `[DÉLAI]` ou `[NOM DU LABORATOIRE]`, s'affiche **surligné en jaune** sur le site. Il reste visible tant que l'équipe n'a pas fourni la donnée. Supprimer les crochets une fois la donnée connue.
- **Variables** : `{marque}`, `{prix}`, `{pilote}` et `{delai}` dans n'importe quel texte sont remplacés par le nom de la marque, le prix, la date du pilote et le délai des résultats définis dans les réglages. Il suffit donc de les modifier une fois (le délai apparaît dans le bandeau du hero, la fiche produit, le parcours, l'écran de l'application et la FAQ).
- **Carrousel** : tant qu'une diapositive n'a pas de photo, elle affiche une maquette (boîte du kit, écran de l'application) ou un emplacement photo. Dès qu'une photo est ajoutée, elle la remplace.
- **Paragraphes** : dans les champs longs, une ligne vide sépare deux paragraphes.
- **Images absentes** : sans image, un bloc rose « Visuel à fournir » s'affiche à la place.

### Accès au CMS en production

Le CMS utilise le backend GitHub, avec authentification via Netlify :

1. Sur GitHub : **Settings > Developer settings > OAuth Apps > New OAuth App**, avec comme callback `https://api.netlify.com/auth/done`.
2. Sur Netlify : **Site configuration > Access & security > OAuth > Install provider**, choisir GitHub, puis coller le Client ID et le Client Secret.
3. Chaque éditeur a besoin d'un compte GitHub avec accès en écriture au dépôt. Il se connecte sur `https://VOTRE-DOMAINE/admin/`.

Chaque enregistrement crée un commit sur `main`, ce qui redéploie le site en une à deux minutes.

> Si la branche de production n'est pas `main`, modifier `backend.branch` dans `public/admin/config.yml`.
> Alternative sans compte GitHub : Netlify Identity avec Git Gateway (`backend: name: git-gateway`), à condition que le service soit disponible sur le compte Netlify.

### CMS en local

Lancer chaque commande dans son propre terminal :

```bash
npm run cms
```

```bash
npm run dev
```

Ouvrir ensuite http://localhost:4321/admin/ et cliquer sur « Se connecter ». Les modifications sont écrites directement dans les fichiers locaux.

**Important** : `public/admin/config.yml` doit rester aligné avec `src/content.config.ts`. Si vous ajoutez un champ dans le schéma, ajoutez-le aussi dans le CMS.

---

## 5. Architecture

```
src/
  content.config.ts      schémas du contenu
  content/               contenu éditable (JSON, Markdown)
  styles/global.css      design system : tokens de couleurs, typo, boutons, accordéons
  layouts/               BaseLayout (head, SEO, header, footer), PageLayout (pages de texte)
  components/            une section = un composant (Hero, OralHealth, Product, Journey, Science, Faq, Waitlist…)
  scripts/               JS léger : carrousel, formulaire, apparitions au scroll
  lib/text.ts            chargement du contenu, variables, surlignage des emplacements
  pages/                 accueil, pages légales, confirmations, 404, robots.txt
netlify/functions/       fonction d'inscription Brevo
public/admin/            Decap CMS
```

**Design system** : toutes les couleurs, tailles et espacements sont des variables CSS définies une seule fois dans `src/styles/global.css`. Breakpoints : mobile jusqu'à 640 px, tablette jusqu'à 1024 px.

**Charte graphique Sana Health (novembre 2026)** appliquée au site, avec les décisions prises depuis :
- Couleurs : le bleu marine `#00182C` est la couleur dominante (fond du site), le rose poudré clair `#FCEBF1` sert de respiration (sections claires, avec un halo rose discret), le rose `#FE2C77` est l'accent (aplats, chiffres, boutons, jauge, pouls). Sur un aplat rose, le texte est bleu. Chaque section choisit son thème avec une classe : `theme-navy` (par défaut), `theme-light` (fond blanc) ou `theme-rose` (aplat rose) ; les couleurs sémantiques (`--fg`, `--fg-2`, `--surface`, `--edge`…) s'adaptent automatiquement.
- Typographies : Copperplate pour les titres (utilisée si elle est installée, sinon Marcellus SC) et Gotham pour le texte (remplacée par Montserrat). Pas d'italique. Dans les titres, `*mot*` passe le mot en rose.
- Logotype : « SANA HEALTH » en Copperplate suivi du pouls animé (`src/components/Logo.astro`). Le monogramme S/O de Sana Oris n'est pas utilisé.
- Signes : le trait-pouls (`PulseLine.astro`), la jauge-score en demi-cercle avec « sur 100 » (`ScoreGauge.astro`, interactive dans « Lire votre score »), le carré arrondi (un seul rayon de 14 px).
- Univers futuriste : microbiote en 3D dans le hero (`src/scripts/sphere.ts`, sphère de particules qui tourne, suit la souris et qu'un anneau balaie), panneaux d'analyse en verre qui flottent, aurore rose animée, halo poudré sous la souris, boutons magnétiques, apparitions floutées en cascade, manifeste et parcours qui s'allument (`src/scripts/fx.ts`).
- Site en une seule page pour le moment. Les pages secondaires (`src/content/pages/`) existent mais sont désactivées : passez `published` à `true` (ou cochez « Page en ligne » dans le CMS) pour en publier une, puis ajoutez-la au menu.
- Le carrousel du kit est dans la fiche produit (`Carousel.astro`). Temps forts en aplat rose ; pied de page en thème nuit.
- Tout s'arrête ou se fige si l'utilisateur a demandé moins d'animations.

**Accessibilité** :
- carrousel avec `aria-roledescription="carrousel"`, pause au survol, au focus et via un bouton, sans défilement automatique si l'utilisateur demande moins d'animations ;
- accordéons avec `button`, `aria-expanded` et `aria-controls` ;
- erreurs du formulaire annoncées avec `role="alert"` ;
- focus visible partout, zones cliquables d'au moins 44 px, lien d'évitement.

**SEO** :
- un seul H1 ;
- balises title et description par page, Open Graph et image de partage ;
- `sitemap-index.xml` et `robots.txt` ;
- données structurées Organization et FAQPage ;
- contenu des accordéons présent dans le HTML.

**Performance** :
- polices auto-hébergées (`@fontsource`) avec préchargement et `font-display: swap` ;
- images en AVIF et WebP, en plusieurs tailles, chargées en différé, sauf la première diapositive du hero, chargée en priorité.

---

## 6. État et points à compléter

### Vérifié

- Build et `astro check` sans erreur.
- Aucune erreur console. Aucun défilement horizontal à 1440 px ni à 390 px.
- Lighthouse mobile sur l'accueil et les pages légales : 100 en performance, accessibilité, bonnes pratiques et SEO. Mesure faite sans les vraies photos, à refaire une fois les images en place.
- Interactions : défilement du carrousel toutes les 4,5 s, pause au survol, aucun défilement si moins d'animations demandées, accordéons et états du formulaire.
- Fonction Brevo testée avec une API simulée : succès, e-mail invalide, consentement manquant, champ piège, origine étrangère, doublon, erreur Brevo, limitation de fréquence, envoi sans JavaScript.
- CMS local : modification d'un texte enregistrée dans `home.json`. Format des chemins d'images validé par le build.

### À faire par l'équipe

- [x] Textes de la maquette intégrés, avec les corrections : « Plus de 500 bactéries » (libellé « Analysées dans votre salive », à valider), « Sans engagement », « Plus de 500 bactéries analysées en détail », « Résultats et recommandations », numérotation 01 à 03 de « Notre science ».
- [ ] Délai des résultats : la maquette indiquait « 10 jours » à deux endroits et « [DÉLAI] » ailleurs. Tout est harmonisé sur une seule valeur, « 10 jours » (réglage `resultsDelay`), à confirmer.
- [ ] Allégations santé (« Le saviez-vous ? ») à faire valider par le comité scientifique.
- [ ] Fournir les données entre crochets : nom du test, spécialité, lieu d'exercice et bio du Dr Demoulin, certification HDS, modalités d'envoi, fiabilité du test, public visé, indicateurs et niveaux de l'écran de résultats, e-mail de contact, liens Instagram et LinkedIn.
- [ ] Fournir les photos : kit en salle de bain, prélèvement en gros plan, photo produit sur fond clair, portrait du Dr Demoulin (et, si souhaité, de vraies photos du kit et de l'application pour remplacer les maquettes).
- [ ] Faire valider les pages légales par un juriste, puis passer `draft` à `false` (le bandeau « Contenu provisoire » disparaît).
- [ ] Brevo : créer la liste et le modèle de double opt-in, renseigner les variables Netlify, puis tester une inscription réelle.
- [ ] Netlify : configurer le fournisseur OAuth GitHub pour `/admin`.
- [ ] Tests manuels sur Safari iOS, Chrome et Firefox après déploiement.

## Positionnement (retours de Shana, décembre 2026)

« Nagummy, la prise de sang de votre santé orale. » Ton médical, pas bien-être. La page raconte, dans l'ordre :
1. Accueil : la formule, l'accroche « 1 personne sur 2 », un exemple de score de risque.
2. Le problème (`#probleme`) : une maladie bactérienne et silencieuse, et ses liens avec le diabète, les maladies cardiovasculaires et Alzheimer, avec leurs sources.
3. Les signaux à surveiller (`#signes`).
4. La réponse médicale (`#parodontie`) : la parodontie médicale, testée par le pôle parodontie de Sana Oris.
5. La mesure (`#offres`, `#score`) : le test, et le score de risque (plus il est haut, plus le risque est élevé), avec des exemples d'écrans de résultats axe par axe.
6. Le parcours (`#parcours`) : mesurer, comprendre, traiter, suivre à 6 mois.
7. La preuve (`#science`) : laboratoire, board scientifique (Dr Julie Demoulin), données.
8. FAQ et liste d'attente.

Prix et dates dans les réglages : `price` (195 €), `priceOld` (210 €, barré), `priceNote` (« Prix de lancement »), `launchDate` (15 décembre), `shipDate` (20 janvier). Variables utilisables dans les textes : `{prix}`, `{prixBarre}`, `{lancement}`, `{livraison}`, `{delai}`, `{marque}`.

Retirés : bandeau défilant, manifeste, « Pourquoi Nagummy », mention « 500+ bactéries », étude pilote sur 8 patients.

Sources citées sur le site : Eke et al., J Dent Res 2012 (prévalence) ; Preshaw et al., Diabetologia 2012 (diabète) ; Sanz et al., J Clin Periodontol 2020 (cardiovasculaire) ; Dominy et al., Science Advances 2019 (Alzheimer).
