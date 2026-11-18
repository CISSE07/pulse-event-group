// Contenu du site. Les valeurs entre crochets sont à remplacer par les vraies infos.
export const CONTACT = {
  email: '[EMAIL]',
  phone: '[TÉLÉPHONE]',
  city: '[VILLE]',
  // Numéro au format international sans « + » ni espaces (ex. 33612345678) : affiche le bouton WhatsApp.
  whatsapp: '',
  // Lien de prise de rendez-vous (ex. https://calendly.com/...) : affiche le bouton « Réserver un appel ».
  booking: '',
};

// Liens des réseaux sociaux : remplacer '#' par l'adresse de vos comptes.
export const SOCIALS = [
  { label: 'Instagram', icon: 'instagram', href: '#' },
  { label: 'Facebook', icon: 'facebook', href: '#' },
  { label: 'TikTok', icon: 'tiktok', href: '#' },
  { label: 'LinkedIn', icon: 'linkedin', href: '#' },
];

export const NAV = [
  { label: 'Prestations', href: '/#prestations' },
  { label: 'Réalisations', href: '/#realisations' },
  { label: 'Photobooth', href: '/#photobooth' },
  { label: 'Contact', href: '/#contact' },
];

// Photos Unsplash (licence Unsplash, usage commercial libre) recadrées au format du cadre.
// Pour une vidéo (showreel), ajouter `video: '/hero/showreel.mp4'` à un visuel : elle remplace la photo,
// qui sert alors d'image d'attente. Format conseillé : vertical 4:5, MP4 H.264, muet, moins de 4 Mo.
export const HERO_SLIDES = [
  { num: '01', image: '/hero/soiree.jpg', alt: 'Soirée sous un lustre en cristal, lumières violettes', cat: 'SOIRÉE PRIVÉE', credit: 'Aleksandr Popov — unsplash.com/@5tep5' },
  { num: '02', image: '/hero/table.jpg', alt: 'Longue table dressée avec bougies et fleurs', cat: 'MARIAGE', credit: 'M F — unsplash.com/@mfe1' },
  { num: '03', image: '/hero/photobooth.jpg', alt: 'Invitée posant devant le fond noir du photobooth', cat: 'PHOTOBOOTH', credit: 'iCanvas Booth — unsplash.com/@icanvasphotobooth' },
];

export const SERVICES = [
  { title: 'Mariages', text: 'De la cérémonie à la dernière danse, une organisation sereine.', image: '/prestations/mariages.jpg', alt: 'Cérémonie de mariage en plein air sous une arche fleurie' },
  { title: 'Entreprises', text: 'Séminaires, lancements de produit, soirées de fin d’année.', image: '/prestations/entreprises.jpg', alt: 'Salle de conférence comble lors d’un événement d’entreprise' },
  { title: 'Soirées privées', text: 'Anniversaires, galas et fêtes de famille, à votre image.', image: '/prestations/soirees.jpg', alt: 'Invités souriants autour d’une table de dîner festive' },
];

// Événements de la galerie. Les 8 premiers forment aussi la mosaïque du hero.
export const GALLERY_EVENTS = [
  { cat: 'SOIRÉE PRIVÉE', image: '/portfolio/p6.jpg', alt: 'Invités en soirée privée', services: ['Organisation complète', 'Photobooth'] },
  { cat: 'LANCEMENT', image: '/portfolio/p8.jpg', alt: 'Piste de danse lors d’un lancement', services: ['Scénographie', 'Coordination'] },
  { cat: 'ENTREPRISE', image: '/portfolio/p2.jpg', alt: 'Dîner d’entreprise aux chandelles', services: ['Coordination', 'Scénographie'] },
  { cat: 'MARIAGE', image: '/portfolio/p7.jpg', alt: 'Décoration de table de mariage', services: ['Décoration', 'Photobooth'] },
  { cat: 'SOIRÉE PRIVÉE', image: '/portfolio/p1.jpg', alt: 'Invités qui dansent', services: ['Décoration', 'Coordination'] },
  { cat: 'PHOTOBOOTH', image: '/portfolio/p3.jpg', alt: 'Néon Photobooth', services: ['Photobooth', 'Décoration'] },
  { cat: 'MARIAGE', image: '/portfolio/p5.jpg', alt: 'Table de réception fleurie', services: ['Organisation complète', 'Décoration'] },
  { cat: 'GALA', image: '/portfolio/p4.jpg', alt: 'Soirée de gala sous les projecteurs', services: ['Organisation complète', 'Décoration'] },
  { cat: 'MARIAGE', image: '/hero/table.jpg', alt: 'Longue table de mariage aux bougies', services: ['Organisation complète', 'Décoration', 'Photobooth'] },
  { cat: 'SOIRÉE PRIVÉE', image: '/hero/soiree.jpg', alt: 'Soirée sous un lustre en cristal', services: ['Décoration', 'Coordination'] },
  { cat: 'PHOTOBOOTH', image: '/hero/photobooth.jpg', alt: 'Invitée devant le fond du photobooth', services: ['Photobooth', 'Animation'] },
  { cat: 'PHOTOBOOTH', image: '/galerie/photobooth-6.jpg', alt: 'Invitée surprise devant le photobooth et ses néons', services: ['Photobooth', 'Animation'] },
  { cat: 'PHOTOBOOTH', image: '/galerie/photobooth-7.jpg', alt: 'Trois amies qui posent au photobooth', services: ['Photobooth', 'Animation'] },
  { cat: 'REMISE DE DIPLÔME', image: '/galerie/photobooth-8.jpg', alt: 'Invitées devant l’arche de ballons de la remise de diplôme', services: ['Décoration', 'Photobooth'] },
  { cat: 'REMISE DE DIPLÔME', image: '/galerie/photobooth-9.jpg', alt: 'Quatre amies devant l’arche de ballons', services: ['Décoration', 'Photobooth'] },
  { cat: 'REMISE DE DIPLÔME', image: '/galerie/photobooth-10.jpg', alt: 'Groupe d’invitées en plein soleil devant les ballons', services: ['Décoration', 'Photobooth'] },
];

// Emplacements de la mosaïque du hero (une case par photo de GALLERY_EVENTS, dans l'ordre).
// x, y, w, h : centre et taille, en px, dans un espace de 1460×700 centré.
export const HERO_MOSAIC = [
  { x: -600, y: -155, w: 220, h: 310 },
  { x: -600, y: 165, w: 220, h: 270 },
  { x: -320, y: -215, w: 260, h: 210 },
  { x: -320, y: 105, w: 260, h: 370 },
  { x: 320, y: -145, w: 260, h: 350 },
  { x: 320, y: 175, w: 260, h: 230 },
  { x: 600, y: -225, w: 220, h: 190 },
  { x: 600, y: 85, w: 220, h: 370 },
];
// Taille finale du cadre du hero au centre de la mosaïque.
export const HERO_MOSAIC_CENTER = { w: 300, h: 368 };

// Identifiant d'URL de chaque étude de cas : /realisations/<slug>.
const slugify = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
GALLERY_EVENTS.forEach((ev, i) => {
  ev.slug = `${slugify(ev.cat)}-${String(i + 1).padStart(2, '0')}`;
});

// Contenu des études de cas, par slug. Tout ce qui manque s'affiche en emplacement [à remplir].
export const CASE_STUDIES = {
  // 'mariage-04': {
  //   title: 'Mariage de Léa et Karim',
  //   client: 'Léa et Karim', date: 'Juin 2026', place: 'Château de …', guests: '180 invités',
  //   brief: '…', challenge: '…', answer: '…',
  //   figures: [{ value: '180', label: 'invités' }, { value: '6', label: 'semaines de préparation' }, { value: '12', label: 'prestataires coordonnés' }],
  //   quote: { text: '…', author: 'Léa', role: 'Mariée' },
  //   photos: ['/realisations/mariage-04/1.jpg', '…'],
  // },
};

export const PROCESS = [
  { title: 'Premier échange', text: 'Un appel pour comprendre votre projet : la date, le lieu, vos invités, l’ambiance que vous imaginez et votre budget.' },
  { title: 'Proposition sur mesure', text: 'Nous revenons avec un concept, une sélection de prestataires et un devis détaillé, ajusté jusqu’à ce qu’il vous ressemble.' },
  { title: 'Préparation', text: 'Nous coordonnons lieu, décoration, traiteur et animations. Vous suivez l’avancement sans avoir à tout gérer.' },
  { title: 'Le jour J', text: 'Notre équipe est sur place du montage au démontage. Vous n’avez qu’une chose à faire : profiter.' },
];

export const TESTIMONIALS = [
  { quote: '[Témoignage du client : ce qui l’a marqué, comment s’est passée l’organisation, le ressenti de ses invités.]', author: '[Prénom Nom]', role: '[Mariage · Lieu · Année]' },
  { quote: '[Témoignage du client : ce qui l’a marqué, comment s’est passée l’organisation, le ressenti de ses invités.]', author: '[Prénom Nom]', role: '[Fonction, entreprise]' },
  { quote: '[Témoignage du client : ce qui l’a marqué, comment s’est passée l’organisation, le ressenti de ses invités.]', author: '[Prénom Nom]', role: '[Soirée privée · Année]' },
];

// Logos des clients ou lieux partenaires (avec leur accord) : { name, logo: '/logos/xxx.svg' }.
export const PARTNERS = Array.from({ length: 6 }, (_, i) => ({ name: `[Client ${i + 1}]`, logo: '' }));

export const FORM = {
  // Adresse d'envoi du formulaire (ex. Formspree : https://formspree.io/f/xxxxxxx), à définir dans .env :
  // VITE_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx
  // Sans adresse, le formulaire ouvre la messagerie du visiteur.
  endpoint: import.meta.env.VITE_FORM_ENDPOINT || '',
  types: ['Mariage', 'Entreprise', 'Soirée privée', 'Photobooth', 'Autre'],
  guests: ['Moins de 50', '50 à 150', '150 à 300', 'Plus de 300'],
  budgets: ['Moins de 5 000 €', '5 000 à 15 000 €', '15 000 à 40 000 €', 'Plus de 40 000 €', 'À définir ensemble'],
};

// Questions fréquentes. Les réponses entre crochets dépendent de votre fonctionnement : à compléter.
export const FAQ = [
  {
    q: 'Dans quelle zone intervenez-vous ?',
    a: '[Zone d’intervention : ville, région, déplacements possibles ailleurs en France ou à l’étranger, et conditions de déplacement.]',
  },
  {
    q: 'Combien de temps à l’avance faut-il vous contacter ?',
    a: '[Délai conseillé selon le type d’événement, par exemple pour un mariage et pour une soirée.] Plus l’échange a lieu tôt, plus le choix de lieux et de prestataires est large.',
  },
  {
    q: 'Quel budget prévoir ?',
    a: 'Chaque événement est construit sur mesure : le budget dépend surtout du nombre d’invités, du lieu et des prestations choisies. [Fourchettes indicatives ou prix « à partir de ». Précisez si le premier rendez-vous et le devis sont gratuits.]',
  },
  {
    q: 'Comment se passe le premier échange ?',
    a: 'Un appel ou un rendez-vous pour comprendre votre projet : la date, le lieu, vos invités, l’ambiance souhaitée et votre budget. Nous revenons ensuite avec un concept et un devis détaillé.',
  },
  {
    q: 'Peut-on réserver uniquement le photobooth ?',
    a: '[Conditions de location du photobooth seul : durée, livraison, installation, impressions, tarif.]',
  },
  {
    q: 'Travaillez-vous avec nos propres prestataires ?',
    a: '[Votre position : par exemple, oui, nous coordonnons volontiers un traiteur ou un photographe que vous avez déjà choisi.]',
  },
  {
    q: 'Êtes-vous présents le jour de l’événement ?',
    a: 'Oui : notre équipe est sur place du montage au démontage et coordonne l’ensemble des prestataires, pour que vous n’ayez qu’à profiter.',
  },
];
