import faqContent from '../content/faq.json';
import galerieContent from '../content/galerie.json';

// Contenu du site. Les valeurs entre crochets sont à remplacer par les vraies infos.
export const CONTACT = {
  email: 'Groupeventpulse@gmail.com',
  // Numéros affichés (le premier sert aussi au lien d'appel principal).
  phones: ['07 68 64 95 73', '07 81 64 97 57'],
  city: '[VILLE]',
  // Numéro au format international sans « + » ni espaces (ex. 33612345678) : affiche le bouton WhatsApp.
  whatsapp: '',
  // Lien de prise de rendez-vous (ex. https://calendly.com/...) : affiche le bouton « Réserver un appel ».
  booking: '',
};

// Liens des réseaux sociaux : remplacer '#' par l'adresse de vos comptes.
export const SOCIALS = [
  { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/groupevent_pulse/' },
  { label: 'Facebook', icon: 'facebook', href: '#' },
  { label: 'TikTok', icon: 'tiktok', href: 'https://www.tiktok.com/@pulse.event.group' },
  { label: 'LinkedIn', icon: 'linkedin', href: '#' },
] as const;

export const NAV = [
  { label: 'Réalisations', href: '/#realisations' },
  { label: 'Photobooth', href: '/#photobooth' },
  { label: 'Contact', href: '/#contact' },
];

// Photos Unsplash (licence Unsplash, usage commercial libre) recadrées au format du cadre.
// Pour une vidéo (showreel), ajouter `video: '/hero/showreel.mp4'` à un visuel : elle remplace la photo,
// qui sert alors d'image d'attente. Format conseillé : vertical 4:5, MP4 H.264, muet, moins de 4 Mo.
export type HeroSlide = { num: string; image: string; alt: string; cat: string; credit?: string; video?: string };
export const HERO_SLIDES: HeroSlide[] = [
  { num: '01', image: '/hero/soiree.jpg', alt: 'Soirée sous un lustre en cristal, lumières violettes', cat: 'SOIRÉE PRIVÉE', credit: 'Aleksandr Popov — unsplash.com/@5tep5' },
  { num: '02', image: '/hero/table.jpg', alt: 'Longue table dressée avec bougies et fleurs', cat: 'MARIAGE', credit: 'M F — unsplash.com/@mfe1' },
  { num: '03', image: '/hero/photobooth.jpg', alt: 'Invitée posant devant le fond noir du photobooth', cat: 'PHOTOBOOTH', credit: 'iCanvas Booth — unsplash.com/@icanvasphotobooth' },
];

export const SERVICES = [
  { title: 'Mariages', text: 'De la cérémonie à la dernière danse, une organisation sereine.', image: '/prestations/mariages.jpg', alt: 'Cérémonie de mariage en plein air sous une arche fleurie' },
  { title: 'Entreprises', text: 'Séminaires, lancements de produit, soirées de fin d’année.', image: '/prestations/entreprises.jpg', alt: 'Salle de conférence comble lors d’un événement d’entreprise' },
  { title: 'Soirées privées', text: 'Anniversaires, galas et fêtes de famille, à votre image.', image: '/prestations/soirees.jpg', alt: 'Invités souriants autour d’une table de dîner festive' },
];

// Contenu initial utilisé sans MySQL. En production, la galerie vient du back-office.
// Les 8 premières forment aussi la mosaïque du hero.
const slugify = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const GALLERY_EVENTS = galerieContent.photos.map((p, i) => ({
  cat: p.categorie, image: p.image, alt: p.description || '',
  slug: `${slugify(p.categorie)}-${String(i + 1).padStart(2, '0')}`,
}));
export type GalleryEvent = typeof GALLERY_EVENTS[number];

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

// Contenu des études de cas, par slug. Tout ce qui manque s'affiche en emplacement [à remplir].
export interface Study {
  title?: string;
  client?: string;
  date?: string;
  place?: string;
  guests?: string;
  brief?: string;
  challenge?: string;
  answer?: string;
  figures?: { value: string; label: string }[];
  quote?: { text: string; author: string; role: string };
  photos?: string[];
}
export const CASE_STUDIES: Record<string, Study> = {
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
  { title: 'Votre demande', text: 'Vous nous indiquez la date, le lieu, le type d’événement et le nombre d’invités. Nous vous répondons rapidement.' },
  { title: 'Devis et réservation', text: 'Vous recevez un devis détaillé. Votre date est réservée dès la signature du devis et le versement de l’acompte.' },
  { title: 'Votre habillage photo', text: 'Nous créons le template de vos photos à votre image : couleurs, prénoms, logo ou thème de la soirée.' },
  { title: 'Le jour J', text: 'Notre équipe installe la borne, l’anime pendant l’événement puis la démonte. Vos photos numériques suivent sous 72 heures environ.' },
];

export const TESTIMONIALS = [
  { quote: '[Témoignage du client : ce qui l’a marqué, comment s’est passée l’organisation, le ressenti de ses invités.]', author: '[Prénom Nom]', role: '[Mariage · Lieu · Année]' },
  { quote: '[Témoignage du client : ce qui l’a marqué, comment s’est passée l’organisation, le ressenti de ses invités.]', author: '[Prénom Nom]', role: '[Fonction, entreprise]' },
  { quote: '[Témoignage du client : ce qui l’a marqué, comment s’est passée l’organisation, le ressenti de ses invités.]', author: '[Prénom Nom]', role: '[Soirée privée · Année]' },
];

// Logos des clients ou lieux partenaires (avec leur accord) : { name, logo: '/logos/xxx.svg' }.
export const PARTNERS = Array.from({ length: 6 }, (_, i) => ({ name: `[Client ${i + 1}]`, logo: '' }));

// Questions initiales pour les installations sans MySQL.
export const FAQ = faqContent.questions.map((x) => ({ q: x.question, a: x.reponse }));
