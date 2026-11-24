// Textes légaux de PULSE EVENT GROUP (document fourni par le client).
// Les valeurs entre crochets restent à compléter ; elles sont surlignées sur le site.
// Penser à mettre à jour UPDATED à chaque modification.

const UPDATED = '24 novembre 2026';
const CONTACT_EMAIL = 'Shumickaelpro@gmail.com';

// Ordre d'affichage dans les liens « Voir aussi » et dans le footer.
export const LEGAL_ORDER = ['mentions-legales', 'confidentialite', 'cgu', 'cgv'];

export const LEGAL_PAGES = {
  'mentions-legales': {
    title: 'Mentions légales',
    short: 'Mentions légales',
    updated: UPDATED,
    sections: [
      {
        title: 'Éditeur du site',
        paragraphs: [
          'Dénomination sociale : PULSE EVENT GROUP',
          'Nom commercial : PULSE EVENT',
          'Forme juridique : Société par actions simplifiée (SAS)',
          'Capital social : 2,00 €',
          'Siège social : 7 Place du Moutier, 94800 Villejuif, France',
          'Immatriculation : RCS Créteil 109 357 558 — SIREN 109 357 558',
          'N° de TVA intracommunautaire : FR62 109357558 [à vérifier sur votre mémento fiscal]',
          'Activité : organisation et production d’événements privés pour particuliers et entreprises',
          `E-mail : ${CONTACT_EMAIL}`,
          'Téléphone : [à compléter si souhaité]',
        ],
      },
      {
        title: 'Directeur de la publication',
        paragraphs: ['Monsieur Shu Mickael, Président de PULSE EVENT GROUP.'],
      },
      {
        title: 'Hébergeur',
        paragraphs: ['Vercel Inc. — 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis — https://vercel.com — privacy@vercel.com'],
      },
      {
        title: 'Propriété intellectuelle',
        paragraphs: [
          'L’ensemble des éléments du site (textes, logo PULSE, charte graphique, photographies, vidéos, templates, illustrations, structure) est la propriété exclusive de PULSE EVENT GROUP ou de ses partenaires et est protégé par le Code de la propriété intellectuelle. Toute reproduction ou exploitation non autorisée est interdite et constitutive de contrefaçon (art. L.335-2 et suivants du CPI).',
        ],
      },
      {
        title: 'Responsabilité',
        paragraphs: [
          'Les informations du site (prestations, tarifs indicatifs) sont fournies à titre informatif et ne constituent pas une offre contractuelle ; seul un devis signé fait foi. PULSE EVENT GROUP ne saurait être tenue responsable des dommages résultant de l’accès ou de l’usage du site, ni de son indisponibilité temporaire.',
        ],
      },
      {
        title: 'Droit applicable',
        paragraphs: ['Les présentes mentions légales sont soumises au droit français.'],
      },
    ],
  },

  confidentialite: {
    title: 'Politique de confidentialité',
    short: 'Confidentialité',
    updated: UPDATED,
    intro: 'Conformément au Règlement (UE) 2016/679 (RGPD) et à la loi « Informatique et Libertés » du 6 janvier 1978 modifiée, PULSE EVENT GROUP, responsable de traitement, informe les utilisateurs sur le traitement de leurs données personnelles.',
    sections: [
      {
        title: 'Données collectées',
        paragraphs: [
          'Les données collectées sont celles transmises volontairement par l’utilisateur via le formulaire de contact, par e-mail ou lors de l’établissement d’un devis : nom, prénom, adresse e-mail, numéro de téléphone, et informations relatives au projet d’événement (date, lieu, nombre d’invités, etc.).',
        ],
      },
      {
        title: 'Finalités et base légale',
        paragraphs: [
          'Ces données sont traitées pour : répondre aux demandes, établir des devis, assurer le suivi de la relation commerciale et exécuter les prestations. La base légale est le consentement de l’utilisateur et/ou l’exécution de mesures précontractuelles et contractuelles, ainsi que le respect des obligations légales (comptables et fiscales).',
        ],
      },
      {
        title: 'Destinataires',
        paragraphs: [
          'Les données sont destinées à PULSE EVENT GROUP uniquement. Elles ne sont ni revendues ni cédées à des tiers à des fins commerciales. Elles peuvent être traitées par nos prestataires techniques (hébergeur, outil de messagerie) agissant pour notre compte.',
        ],
      },
      {
        title: 'Durée de conservation',
        paragraphs: [
          'Les données sont conservées le temps nécessaire au traitement de la demande et de la relation commerciale, puis archivées conformément aux durées légales applicables (notamment 10 ans pour les pièces comptables).',
        ],
      },
      {
        title: 'Vos droits',
        paragraphs: [
          `Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données, ainsi que du droit de définir des directives relatives à leur sort après votre décès. Ces droits s’exercent à : ${CONTACT_EMAIL}. Vous pouvez introduire une réclamation auprès de la CNIL (www.cnil.fr).`,
        ],
      },
      {
        title: 'Politique de cookies',
        paragraphs: [
          'Un cookie est un petit fichier déposé sur votre terminal lors de la visite d’un site.',
          'Les polices de caractères du site sont chargées depuis les serveurs de Google Fonts (Google), ce qui transmet votre adresse IP à Google lors de l’affichage des pages. Aucun cookie n’est déposé à cette occasion.',
          'Cookies strictement nécessaires : indispensables au fonctionnement et à la sécurité du site, ils ne requièrent pas de consentement.',
          'Cookies de mesure d’audience et de suivi publicitaire (statistiques, pixel de réseaux sociaux tel que Meta, Google Analytics, etc.) : ils ne sont déposés qu’après recueil de votre consentement via un bandeau dédié, conformément aux recommandations de la CNIL.',
          'Vous pouvez à tout moment retirer votre consentement ou configurer votre navigateur pour refuser les cookies. [À adapter : si vous utilisez un pixel Meta ou Google Analytics, un bandeau de consentement doit être effectivement installé sur le site.]',
        ],
      },
    ],
  },

  cgu: {
    title: 'Conditions générales d’utilisation',
    short: 'CGU',
    updated: UPDATED,
    sections: [
      { title: 'Objet', paragraphs: ['Les présentes CGU définissent les modalités d’accès et d’utilisation du site édité par PULSE EVENT GROUP.'] },
      { title: 'Acceptation', paragraphs: ['La navigation sur le site implique l’acceptation pleine et entière des présentes CGU. L’utilisateur qui ne les accepte pas est invité à ne pas utiliser le site.'] },
      { title: 'Accès au site', paragraphs: ['Le site est accessible gratuitement. Les coûts d’accès (matériel, connexion) sont à la charge de l’utilisateur. L’Éditeur s’efforce de maintenir le site accessible mais ne garantit pas une disponibilité permanente et peut le modifier, suspendre ou interrompre sans préavis, notamment pour maintenance ou cas de force majeure.'] },
      { title: 'Prestations et devis', paragraphs: ['Les prestations et tarifs éventuellement présentés sur le site le sont à titre indicatif et sans valeur contractuelle. Toute prestation fait l’objet d’un devis personnalisé, seul document contractuel.'] },
      { title: 'Propriété intellectuelle', paragraphs: ['Tous les contenus du site demeurent la propriété exclusive de l’Éditeur. Toute reproduction ou exploitation non autorisée est interdite.'] },
      { title: 'Obligations de l’utilisateur', paragraphs: ['L’utilisateur s’engage à un usage conforme à la loi et aux présentes CGU, et s’interdit tout usage frauduleux ou toute action nuisant au fonctionnement du site.'] },
      { title: 'Liens, responsabilité, modification', paragraphs: ['Le site peut renvoyer vers des sites tiers dont l’Éditeur n’est pas responsable. L’Éditeur ne garantit pas l’absence d’erreurs et ne saurait être tenu responsable des dommages liés à l’usage du site. Les CGU applicables sont celles en vigueur à la date de consultation ; l’Éditeur peut les modifier à tout moment.'] },
      { title: 'Droit applicable', paragraphs: ['CGU régies par le droit français ; compétence des tribunaux français.'] },
    ],
  },

  cgv: {
    title: 'Conditions générales de vente',
    short: 'CGV',
    updated: UPDATED,
    sections: [
      { title: 'Objet et champ d’application', paragraphs: ['Les présentes CGV régissent les ventes de prestations de PULSE EVENT GROUP (ci-après « le Prestataire ») : organisation d’événements, location opérée de photobooth et prestations associées, au profit de tout client, particulier ou professionnel (ci-après « le Client »). Toute commande implique l’acceptation sans réserve des présentes CGV, qui prévalent sur tout autre document du Client.'] },
      { title: 'Devis et formation du contrat', paragraphs: ['Chaque prestation fait l’objet d’un devis détaillé. Le devis est valable 30 jours à compter de son émission, sauf mention contraire. Le contrat est formé à réception du devis daté, signé avec la mention « Bon pour accord » et du versement de l’acompte prévu. La date de l’événement n’est réservée de façon ferme qu’à compter de ces deux conditions réunies.'] },
      { title: 'Prix', paragraphs: ['Les prix sont exprimés en euros, hors taxes (HT), auxquels s’ajoute la TVA au taux en vigueur (20 %). Les tarifs indiqués sur le site ou dans des grilles sont donnés à titre indicatif ; seul le prix du devis fait foi. Des frais complémentaires (déplacement au-delà de l’Île-de-France, durée supplémentaire, volume de tirages supplémentaire, options) peuvent s’appliquer et figurent au devis.'] },
      {
        title: 'Modalités de paiement',
        paragraphs: [
          'Acompte de 30 % du montant total à la réservation, pour confirmer la date.',
          'Solde réglé au plus tard le jour de l’événement, sauf accord écrit contraire.',
          'Moyens de paiement acceptés : virement bancaire ou espèces (dans la limite légale applicable aux paiements en espèces).',
          'L’acompte versé a la nature juridique d’un acompte (et non d’arrhes) : il engage fermement les deux parties. En cas de retard de paiement, des pénalités au taux légal en vigueur et une indemnité forfaitaire de recouvrement de 40 € (pour les professionnels) pourront être appliquées.',
        ],
      },
      { title: 'Dépôt de garantie (caution)', paragraphs: ['Un chèque de caution peut être demandé à la mise à disposition du matériel. Il n’est pas encaissé et est restitué après l’événement, sous réserve de la restitution du matériel en bon état. Il ne sera encaissé, en tout ou partie, qu’en cas de casse, perte, vol ou dégradation du matériel imputable au Client ou à ses invités, à hauteur du préjudice subi.'] },
      { title: 'Droit de rétractation', paragraphs: ['Les prestations du Prestataire étant des services de loisirs fournis à une date déterminée, le droit de rétractation de 14 jours ne s’applique pas, conformément à l’article L.221-28 3° du Code de la consommation. La commande est donc ferme dès sa confirmation.'] },
      {
        title: 'Annulation et report',
        paragraphs: [
          'Annulation par le Client : l’acompte versé reste acquis au Prestataire à titre de dédommagement (travail de préparation, date bloquée, template conçu). En cas d’annulation à moins de 15 jours de l’événement, le Client reste redevable de 50 % du montant total ; à moins de 7 jours, de 100 %.',
          'Report : un report peut être accordé sous réserve des disponibilités du Prestataire ; l’acompte est alors conservé et imputé sur la nouvelle date.',
          'Annulation par le Prestataire : en cas d’impossibilité d’assurer la prestation de son fait (hors force majeure), le Prestataire restitue l’intégralité des sommes versées, sans autre indemnité.',
        ],
      },
      { title: 'Déroulement de la prestation — conditions matérielles', paragraphs: ['Le Client s’engage à mettre à disposition, à ses frais : un espace adapté (surface suffisante, de préférence à l’abri des intempéries), un accès à une prise électrique à proximité, ainsi qu’un accès permettant le chargement, l’installation et la désinstallation du matériel. Le Prestataire assure lui-même l’installation, l’exploitation et la désinstallation ; le matériel n’est jamais confié seul au Client (prestation clé en main opérée). Les horaires de présence et d’exploitation sont définis au devis ou convenus conjointement.'] },
      { title: 'Obligations du Client', paragraphs: ['Le Client s’engage à fournir les informations nécessaires à la conception du template (couleurs, logos, prénoms, thème) dans les délais convenus, à garantir un environnement sûr pour le matériel et l’équipe, et à répondre des agissements de ses invités. Tout retard ou manquement du Client (accès, électricité, informations) susceptible d’écourter ou d’empêcher la prestation ne saurait engager la responsabilité du Prestataire ni donner lieu à remboursement.'] },
      { title: 'Obligations et responsabilité du Prestataire', paragraphs: ['Le Prestataire s’engage à fournir une prestation conforme au devis, avec un matériel en bon état de fonctionnement. Sa responsabilité est limitée au montant de la prestation. Il ne saurait être tenu responsable d’une inexécution due à un cas de force majeure, au fait du Client ou d’un tiers. En cas de panne technique ponctuelle du matériel d’impression, les photographies numériques continuent d’être réalisées et sont remises au Client ; un geste commercial pourra être proposé si l’impression est durablement interrompue.'] },
      { title: 'Propriété intellectuelle des créations', paragraphs: ['Les templates, visuels et créations réalisés par le Prestataire demeurent sa propriété intellectuelle. Le Client en bénéficie pour son événement mais ne peut les revendre, les réutiliser pour un autre événement ou les céder à un tiers sans accord écrit.'] },
      { title: 'Droit à l’image et photographies', paragraphs: ['Les photographies et vidéos sont réalisées pour le Client et ses invités, qui en disposent à titre privé. Le Prestataire pourra, sauf opposition écrite du Client, utiliser certaines réalisations à des fins de promotion (site, réseaux sociaux, portfolio). Le Client fait son affaire du recueil du consentement de ses invités à être photographiés. Les images numériques sont transmises au Client dans un délai indicatif de 72 heures après l’événement.'] },
      { title: 'Force majeure', paragraphs: ['Aucune des parties ne pourra être tenue responsable d’un manquement dû à un cas de force majeure au sens de l’article 1218 du Code civil. Si la force majeure empêche la prestation, les parties rechercheront un report ; à défaut, les sommes versées correspondant à des prestations non réalisées sont restituées, déduction faite des frais déjà engagés.'] },
      { title: 'Assurance', paragraphs: ['Le Prestataire déclare être titulaire d’une assurance responsabilité civile professionnelle couvrant son activité. [À compléter : nom de l’assureur et n° de police, une fois souscrite.]'] },
      { title: 'Réclamations et médiation de la consommation', paragraphs: [`Toute réclamation doit être adressée à : ${CONTACT_EMAIL}. Conformément aux articles L.612-1 et suivants du Code de la consommation, le Client particulier a le droit de recourir gratuitement à un médiateur de la consommation en vue de la résolution amiable d’un litige. [À compléter : coordonnées du médiateur de la consommation auquel le Prestataire a adhéré — adhésion obligatoire pour toute vente aux particuliers.] Le Client peut également recourir à la plateforme européenne de règlement en ligne des litiges.`] },
      { title: 'Droit applicable et litiges', paragraphs: ['Les présentes CGV sont régies par le droit français. À défaut de résolution amiable, les tribunaux français sont seuls compétents.'] },
    ],
  },
};

export const LEGAL_SIGNATURE = 'PULSE EVENT GROUP — SAS au capital de 2,00 € — RCS Créteil 109 357 558 — 7 Place du Moutier, 94800 Villejuif.';
