// Contenu des pages légales. Les valeurs entre crochets sont à compléter.
// Ces textes sont des modèles : faites-les relire (expert-comptable, juriste) avant la mise en ligne.

export const LEGAL_PAGES = {
  'mentions-legales': {
    title: 'Mentions légales',
    updated: '18 novembre 2026',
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
        paragraphs: ['Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis (vercel.com).'],
      },
      {
        title: 'Propriété intellectuelle',
        paragraphs: [
          'L’ensemble des contenus du site est protégé par le droit d’auteur. Toute reproduction ou réutilisation sans autorisation écrite préalable est interdite.',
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
    updated: '18 novembre 2026',
    sections: [
      {
        title: 'Responsable du traitement',
        paragraphs: ['[Raison sociale], [adresse complète], joignable à l’adresse [EMAIL].'],
      },
      {
        title: 'Données collectées',
        paragraphs: [
          'Lorsque vous envoyez une demande de devis, nous recevons les informations que vous saisissez : nom, adresse email, téléphone (facultatif), type d’événement, date, lieu, nombre d’invités, budget envisagé, message et moyen de contact préféré.',
          'Lors de chaque visite, l’hébergeur Vercel enregistre automatiquement des journaux techniques (adresse IP, date et heure, page demandée, navigateur). Ils servent uniquement à faire fonctionner le site et à le protéger contre les abus, et sont conservés pour une durée limitée par Vercel.',
          'Le formulaire contient un champ invisible qui permet d’écarter les envois automatiques des robots, sans aucun suivi des visiteurs. Aucune autre donnée personnelle n’est collectée par le site.',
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
          'Les demandes sont lues par l’équipe de [raison sociale]. Elles sont traitées par une fonction hébergée chez Vercel (États-Unis), puis transmises par email via la messagerie Gmail de Google, au moyen de la bibliothèque d’envoi Nodemailer. Ces prestataires agissent en tant que sous-traitants ; les transferts vers les États-Unis sont encadrés par les clauses contractuelles types de la Commission européenne.',
          'Un email de confirmation reprenant votre demande vous est envoyé à l’adresse indiquée.',
        ],
      },
      {
        title: 'Durée de conservation',
        paragraphs: ['Le site ne conserve aucune demande : il n’a pas de base de données. Votre demande existe uniquement sous forme d’email dans la messagerie de [raison sociale], où elle est gardée le temps de vous répondre et de suivre votre projet, puis supprimée.'],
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
          'Les polices de caractères sont chargées depuis les serveurs de Google Fonts, ce qui transmet votre adresse IP à Google lors de l’affichage des pages.',
        ],
      },
    ],
  },
};
