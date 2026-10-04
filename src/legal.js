// Contenu des pages légales. Les valeurs entre crochets sont à compléter.
// Ces textes sont des modèles : faites-les relire (expert-comptable, juriste) avant la mise en ligne.

export const LEGAL_PAGES = {
  'mentions-legales': {
    title: 'Mentions légales',
    updated: '[date de mise à jour]',
    sections: [
      {
        title: 'Éditeur du site',
        paragraphs: [
          'Le site est édité par [raison sociale], [forme juridique] au capital de [montant] €, immatriculée au RCS de [ville] sous le numéro [numéro SIREN], dont le siège social est situé [adresse complète].',
          'Numéro de TVA intracommunautaire : [numéro]. Email : [EMAIL]. Téléphone : [TÉLÉPHONE].',
        ],
      },
      {
        title: 'Directeur de la publication',
        paragraphs: ['[Prénom Nom], en qualité de [fonction].'],
      },
      {
        title: 'Hébergement',
        paragraphs: ['Le site est hébergé par [nom de l’hébergeur], [adresse de l’hébergeur], [téléphone ou site de l’hébergeur].'],
      },
      {
        title: 'Propriété intellectuelle',
        paragraphs: [
          'L’ensemble des contenus du site (textes, logo, identité visuelle, photographies, vidéos) est protégé par le droit d’auteur. Toute reproduction ou réutilisation sans autorisation écrite préalable est interdite.',
          'Crédits photos : [vos photographes]. Certaines photographies proviennent d’Unsplash et sont utilisées selon la licence Unsplash.',
        ],
      },
      {
        title: 'Responsabilité',
        paragraphs: [
          'Les informations publiées sur le site sont fournies à titre indicatif. [Raison sociale] s’efforce de les tenir à jour mais ne peut garantir leur exhaustivité. Les liens vers des sites tiers n’engagent pas la responsabilité de [raison sociale].',
        ],
      },
    ],
  },

  confidentialite: {
    title: 'Politique de confidentialité',
    updated: '[date de mise à jour]',
    sections: [
      {
        title: 'Responsable du traitement',
        paragraphs: ['[Raison sociale], [adresse complète], joignable à l’adresse [EMAIL].'],
      },
      {
        title: 'Données collectées',
        paragraphs: [
          'Lorsque vous envoyez une demande de devis, nous recevons les informations que vous saisissez : nom, adresse email, téléphone (facultatif), type d’événement, date, lieu, nombre d’invités, budget envisagé, message et moyen de contact préféré.',
          'Aucune autre donnée personnelle n’est collectée par le site.',
        ],
      },
      {
        title: 'Utilisation des données',
        paragraphs: [
          'Ces informations servent uniquement à répondre à votre demande et à préparer une proposition. Ce traitement repose sur les mesures précontractuelles prises à votre demande (article 6.1.b du RGPD).',
          'Elles ne sont ni vendues ni cédées à des tiers.',
        ],
      },
      {
        title: 'Destinataires',
        paragraphs: [
          'Les demandes sont lues par l’équipe de [raison sociale]. Elles transitent par le service d’envoi de formulaires [Formspree / autre service], qui agit en tant que sous-traitant [préciser la localisation des serveurs et les garanties en cas de transfert hors de l’Union européenne].',
        ],
      },
      {
        title: 'Durée de conservation',
        paragraphs: ['Les demandes sont conservées [durée, par exemple 3 ans à compter du dernier contact], puis supprimées.'],
      },
      {
        title: 'Vos droits',
        paragraphs: [
          'Vous pouvez accéder à vos données, les faire rectifier ou effacer, vous opposer à leur traitement ou en demander la limitation ou la portabilité, en écrivant à [EMAIL].',
          'Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (cnil.fr).',
        ],
      },
      {
        title: 'Cookies et stockage',
        paragraphs: [
          'Le site n’utilise ni cookie publicitaire ni outil de mesure d’audience. Il enregistre seulement, dans votre navigateur et pour la durée de la visite, le fait que l’animation d’ouverture a déjà été vue.',
          'Les polices de caractères sont chargées depuis les serveurs de Google Fonts, ce qui transmet votre adresse IP à Google. [Supprimer ce paragraphe si les polices sont hébergées sur le site.]',
        ],
      },
    ],
  },
};
