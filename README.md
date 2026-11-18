# Pulse Event Group

Site vitrine de **Pulse Event Group**, agence événementielle (mariages, événements d'entreprise, soirées privées, photobooth).
Site monopage en React + Vite, avec une page par étude de cas.

## Démarrer

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev       # génère les images puis lance le serveur : http://localhost:5173
npm run build     # génère les images puis construit le site dans dist/
npm run preview   # sert le build localement pour le vérifier
npm run images    # régénère seulement les images optimisées
```

## Variables d'environnement

Copier `.env.example` en `.env` (non versionné) et compléter :

| Variable | Rôle |
|---|---|
| `VITE_SITE_URL` | Adresse publique du site, sans `/` final (ex. `https://pulse-event.fr`). Indispensable pour que l'image de partage s'affiche sur WhatsApp, Facebook et LinkedIn |
| `VITE_FORM_ENDPOINT` | Adresse d'envoi du formulaire de devis (voir ci-dessous) |

## Configuration

### Formulaire de devis

Le formulaire envoie les demandes à l'adresse `VITE_FORM_ENDPOINT` :

- Avec [Formspree](https://formspree.io) (gratuit pour démarrer) : créer un formulaire, copier son adresse, puis relancer `npm run dev` ou `npm run build`.
- Sans cette variable, le formulaire ouvre la messagerie du visiteur avec la demande déjà rédigée.
- Les champs envoyés sont `type`, `date`, `date_flexible`, `place`, `guests`, `budget`, `message`, `name`, `email`, `phone` et `reach`. Un champ caché `website` sert de piège anti-robots.

### Coordonnées, réseaux, prise de rendez-vous

Tout est dans `src/data.js` :

| Constante | Rôle |
|---|---|
| `CONTACT.email`, `CONTACT.phone`, `CONTACT.city` | Coordonnées affichées dans le contact et le menu mobile |
| `CONTACT.whatsapp` | Numéro au format international sans `+` ni espaces (ex. `33612345678`). Fait apparaître le bouton WhatsApp |
| `CONTACT.booking` | Lien de prise de rendez-vous (ex. Calendly). Fait apparaître le bouton « Réserver un appel » |
| `SOCIALS` | Liens Instagram, Facebook et TikTok (`'#'` par défaut) |

## Modifier le contenu

Le contenu est centralisé dans **`src/data.js`**. Les valeurs entre crochets (`[EMAIL]`, `[Lieu]`, `[Prénom Nom]`…) sont des emplacements à remplacer.

| Constante | Contenu |
|---|---|
| `HERO_SLIDES` | Les 3 visuels du cadre animé du hero. Ajouter `video: '/hero/showreel.mp4'` pour afficher une vidéo à la place de la photo (format conseillé : vertical 4:5, MP4 H.264, muet, moins de 4 Mo) |
| `GALLERY_EVENTS` | Les événements de la galerie. Les 8 premiers forment aussi la mosaïque du hero |
| `HERO_MOSAIC` | Position et taille des 8 photos de la mosaïque |
| `SERVICES` | Les cartes Prestations |
| `PROCESS` | Les 4 étapes de « Comment on travaille » |
| `TESTIMONIALS` | Les témoignages clients |
| `PARTNERS` | Logos clients ou lieux partenaires : `{ name, logo: '/logos/xxx.svg' }` |
| `CASE_STUDIES` | Contenu des pages d'études de cas, par identifiant (un exemple commenté est dans le fichier) |
| `FORM` | Choix proposés dans le formulaire (types, invités, budgets) |

### Images

Les photos sources (JPG ou PNG, au moins 1600 px de large si possible) vont dans **`images/`**. Elles se référencent dans `data.js` comme si elles étaient à la racine : `images/portfolio/p1.jpg` s'écrit `/portfolio/p1.jpg`.

`npm run images` (lancé automatiquement par `dev` et `build`) les convertit en WebP en 480, 960 et 1600 px dans `public/`. Ces fichiers générés ne sont pas versionnés. Le composant `Img.jsx` laisse ensuite le navigateur charger la plus petite taille suffisante.

Les autres fichiers statiques (logos SVG, vidéo, icônes) vont directement dans `public/`.

### Pages légales et FAQ

- Les textes des pages `/mentions-legales` et `/confidentialite` sont dans `src/legal.js`. Ce sont des modèles, qui décrivent ce que fait réellement le site (formulaire, absence de cookies de suivi, polices Google). Ils sont à compléter et à faire relire.
- Les questions fréquentes sont dans `FAQ` (`src/data.js`).

### Icônes et image de partage

- `public/favicon.svg` est l'icône d'onglet. Après l'avoir modifiée, `node scripts/favicons.mjs` régénère `favicon.ico`, `apple-touch-icon.png` et `icon-512.png`.
- `public/og-image.jpg` (1200 × 630) est l'aperçu affiché quand on partage le site. Son modèle est `scripts/og/og.html` : le modifier, puis en refaire une capture à 1200 × 630.

## Ce que fait le site

L'accueil enchaîne : écran d'ouverture → hero → mosaïque puis spirale (galerie) → Prestations → Comment on travaille → Photobooth → Témoignages → Contact → footer.

- **Écran d'ouverture** (`Loader.jsx`) : le logo et une ligne de pouls dorée. Affiché une fois par visite.
- **Hero épinglé** (`Hero.jsx`, `HeroReel.jsx`) : sur grand écran, le hero reste fixe pendant le scroll. Le cadre photo rejoint le centre, la mosaïque se forme, puis les photos s'enroulent en une spirale que le scroll fait tourner. Un clic sur une photo ouvre sa fiche (`GalleryDetail.jsx`).
  - La durée du blocage se règle avec `PIN_SCREENS` (en hauteurs d'écran).
  - Le découpage de l'animation se règle avec l'objet `T` de `HeroReel.jsx`.
- **Galerie mobile** (`Gallery.jsx`) : sur mobile, ou si le visiteur a demandé moins d'animations, la spirale est remplacée par une grille de photos.
- **Études de cas** (`CaseStudy.jsx`) : une page par événement, à l'adresse `/realisations/<identifiant>` (ex. `/realisations/mariage-04`). L'identifiant est généré à partir de la catégorie et de la position dans `GALLERY_EVENTS`.
- **Formulaire en 3 étapes** (`Contact.jsx`, `DatePicker.jsx`) : validation champ par champ et calendrier sur mesure en français.
- **Header** (`Header.jsx`) : se cache au scroll vers le bas et réapparaît au scroll vers le haut. Un point doré suit la section en cours. Sur mobile, le menu s'ouvre en plein écran.
- **FAQ** (`Faq.jsx`) : questions en accordéon, avant le formulaire.
- **Pages légales** (`LegalPage.jsx`) : `/mentions-legales` et `/confidentialite`.
- **Footer** (`Footer.jsx`) : le mot « PULSE » se remplit d'or au scroll, puis bat une fois arrivé en bas.
- **Bouton devis fixe** (`StickyCta.jsx`) : sur mobile uniquement.

### Accessibilité

- Les effets de scroll et les animations sont désactivés quand le système demande moins d'animations (`prefers-reduced-motion`).
- Le menu, la fiche de la galerie et le calendrier se ferment avec Échap.
- Le calendrier et la fiche de la galerie se pilotent aussi au clavier.

## Organisation du code

```
src/
  main.jsx          point d'entrée
  App.jsx           choix de la page (accueil ou étude de cas) et ordre des sections
  data.js           tout le contenu
  legal.js          textes des pages légales
  hooks.js          hooks partagés (mouvement réduit, taille d'un élément, visibilité, mode épinglé)
  index.css         styles : variables de couleurs en haut (--dark, --cream, --accent…)
  components/       une section ou un élément d'interface par fichier
images/             photos sources (converties par npm run images)
public/             fichiers servis tels quels : favicon, image de partage, + images générées
scripts/
  images.mjs        conversion des photos en WebP
  favicons.mjs      génération des icônes
  og/og.html        modèle de l'image de partage
```

Il n'y a pas de bibliothèque de routage : `App.jsx` lit l'adresse de la page. Les liens internes sont de simples liens HTML (`/#contact`, `/realisations/...`).

## Déploiement

`npm run build` produit un site statique dans `dist/`, à servir tel quel.

- Le build copie `index.html` en `404.html`, pour que les adresses `/realisations/...`, `/mentions-legales` et `/confidentialite` fonctionnent sur un hébergement statique (GitLab Pages, Netlify, etc.).
- Les chemins sont absolus (`/hero/...`, `/realisations/...`) : le site doit être servi **à la racine d'un domaine** (ex. `pulse-event.fr`). Sur une adresse GitLab Pages de projet du type `cisse07.gitlab.io/purse-event-group/`, il faudrait adapter l'option `base` de Vite et les chemins.

## Photos et licences

Les photos actuelles viennent d'[Unsplash](https://unsplash.com/license) (usage commercial libre) et servent à remplir le site en attendant les photos des vrais événements :

- Hero : Aleksandr Popov (@5tep5), M F (@mfe1), iCanvas Booth (@icanvasphotobooth).
- Mosaïque et galerie : photos Unsplash libres de droits.

## À compléter avant la mise en ligne

- [ ] Email, téléphone, ville (`CONTACT`)
- [ ] Liens des réseaux sociaux (`SOCIALS`)
- [ ] `VITE_FORM_ENDPOINT` pour recevoir les demandes
- [ ] Photos des prestations (`SERVICES`, encore des emplacements beiges)
- [ ] Photos et vidéo des vrais événements (hero, galerie)
- [ ] Témoignages et logos partenaires
- [ ] Contenu des études de cas (`CASE_STUDIES`)
- [ ] `VITE_SITE_URL` (aperçu des liens partagés)
- [ ] Textes des pages légales (`src/legal.js`), à faire relire
- [ ] Réponses de la FAQ (`FAQ`)
