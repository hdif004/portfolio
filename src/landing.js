/**
 * Pages de service (en français uniquement) : une URL par recherche visée sur Google.
 *
 * Seule source des textes, lue par `LandingPage.vue` et par `scripts/seo.mjs`. N'y mettre que des
 * faits vérifiables : les missions citées viennent de la section Réalisations (`projects.items`).
 */
export const LANDINGS = [
  {
    slug: 'developpeur-shopify-freelance',
    nav: 'Développeur Shopify freelance',
    title: 'Développeur Shopify freelance – Hudayfa Koujdal',
    description:
      'Hudayfa Koujdal, développeur Shopify freelance : thème Liquid, page produit, panier, correction de bugs et migration. Quatre boutiques Shopify à voir.',
    serviceType: 'Développement Shopify',
    h1: 'Développeur Shopify freelance',
    intro: [
      "Je suis Hudayfa Koujdal, développeur web freelance. J'interviens sur le code des boutiques Shopify : créer une page à partir d'une maquette, refaire un panier, corriger un bug ou reprendre une boutique venue d'une autre plateforme.",
      "Depuis novembre 2025, j'ai travaillé sur quatre boutiques Shopify. Elles sont présentées plus bas, avec ce que j'ai fait sur chacune.",
    ],
    sections: [
      {
        title: 'Ce que je peux faire sur votre boutique',
        list: [
          [
            'Intégrer une maquette',
            "Votre page d'accueil ou votre page produit, développée en Liquid à partir du design que vous fournissez.",
          ],
          [
            'Retravailler le panier',
            'Panier latéral, barre de progression vers la livraison offerte, suggestions de produits.',
          ],
          [
            'Modifier la page produit',
            'Ajouter, déplacer ou transformer des blocs quand les réglages du thème ne suffisent plus.',
          ],
          [
            'Corriger un bug',
            'Un ajout au panier qui ne marche plus, un affichage cassé, une erreur JavaScript.',
          ],
          [
            'Migrer vers Shopify',
            'Produits, collections, avis clients et redirections depuis WooCommerce.',
          ],
        ],
      },
      {
        title: 'Du code dans le thème plutôt qu’une application de plus',
        paragraphs: [
          "Beaucoup de fonctions peuvent être développées directement dans le thème. C'est ce que j'ai fait pour Sàntibé : la barre de livraison offerte et les suggestions du panier fonctionnent sans application tierce, donc sans abonnement supplémentaire pour elles.",
          "Ce n'est pas toujours le bon choix. Pour des besoins comme les abonnements ou un programme de fidélité, une application existante est souvent plus raisonnable qu'un développement sur mesure.",
        ],
      },
      {
        title: 'Le thème Horizon',
        paragraphs: [
          "Horizon est un thème gratuit de Shopify, construit avec des blocs que l'on peut imbriquer. Je l'ai utilisé pour Soliferme, Soraali et Mudaparis : intégration d'une page d'accueil, correction de l'ajout au panier et configuration du thème après une migration.",
        ],
      },
    ],
    projects: ['santibe', 'soliferme', 'soraali', 'mudaparis'],
    faq: [
      [
        'Pouvez-vous intervenir sur une boutique déjà en ligne ?',
        "Oui. Les modifications se préparent sur une copie du thème. Vous les vérifiez avec un lien d'aperçu, puis on publie.",
      ],
      [
        'Prenez-vous les petites missions ?',
        "Oui. Pour Soraali, par exemple, il s'agissait uniquement de corriger des bugs à l'ajout au panier.",
      ],
      [
        'Combien coûte une intervention ?',
        "Cela dépend du travail demandé, je n'affiche donc pas de prix au hasard. Décrivez votre besoin dans le formulaire, avec l'adresse de votre boutique : je la regarde avant de vous répondre.",
      ],
    ],
  },
  {
    slug: 'migration-woocommerce-shopify',
    nav: 'Migration WooCommerce vers Shopify',
    title: 'Migration WooCommerce vers Shopify – Hudayfa Koujdal',
    description:
      "Migration de WooCommerce vers Shopify par un développeur freelance : produits, collections, avis et redirections 301. L'exemple de la boutique Mudaparis.",
    serviceType: 'Migration WooCommerce vers Shopify',
    h1: 'Migration WooCommerce vers Shopify',
    intro: [
      "Changer de plateforme, ce n'est pas seulement copier des produits. Il faut aussi reprendre les collections, les avis et les images, puis rediriger chaque ancienne adresse pour que vos clients et Google retrouvent vos pages.",
      "Je suis Hudayfa Koujdal, développeur web freelance. J'ai réalisé cette migration pour Mudaparis, une marque de tenues traditionnelles marocaines pour hommes.",
    ],
    sections: [
      {
        title: 'L’exemple de Mudaparis',
        paragraphs: [
          'La boutique est passée de WooCommerce à Shopify en novembre 2025. Voici ce qui a été fait :',
        ],
        list: [
          [
            'Le catalogue',
            'Plus de 100 produits et plus de dix collections transférés, par export CSV et script.',
          ],
          ['Les avis clients', 'Repris eux aussi, pour ne pas repartir de zéro.'],
          ['Les adresses', 'Toutes les anciennes URL redirigées en 301 vers les nouvelles pages.'],
          ['Le thème', 'Configuration du thème Shopify Horizon.'],
        ],
      },
      {
        title: 'Pourquoi les redirections comptent autant',
        paragraphs: [
          "Shopify impose la forme de ses adresses : un produit se trouve toujours sous /products/ et une collection sous /collections/. Les adresses de WooCommerce sont différentes, donc presque toutes vos pages changent d'URL.",
          "Sans redirection, un lien partagé, un favori ou un résultat Google mène à une page d'erreur. Une redirection 301 envoie le visiteur au bon endroit et indique à Google que la page a déménagé. Des variations de positions restent possibles pendant quelques semaines, même quand tout est bien fait.",
        ],
      },
      {
        title: 'Ce qu’il faut vérifier avant de commencer',
        list: [
          [
            'Les mots de passe',
            'Ils ne se transfèrent pas vers Shopify. Vos clients devront réactiver leur compte ou se connecter avec un code reçu par e-mail.',
          ],
          [
            'Les extensions',
            'Une extension WooCommerce ne fonctionne pas sur Shopify. Il faut lister celles que vous utilisez et décider lesquelles remplacer.',
          ],
          [
            'Le design',
            'Un thème WordPress ne se transfère pas non plus. La boutique est remontée sur un thème Shopify.',
          ],
          [
            'Les articles et pages',
            'Le contenu du blog et des pages doit être repris, puis redirigé comme les produits.',
          ],
        ],
      },
    ],
    projects: ['mudaparis'],
    faq: [
      [
        'Ma boutique sera-t-elle fermée pendant la migration ?',
        "Non, ce n'est pas nécessaire. La boutique Shopify se prépare à part pendant que l'ancienne continue de vendre. Le nom de domaine est basculé à la fin.",
      ],
      [
        'Vais-je perdre mon référencement ?',
        'Personne ne peut garantir des positions sur Google. Les redirections 301 et la reprise des titres, des textes et des images limitent fortement le risque.',
      ],
      [
        'Combien coûte une migration ?',
        "Le nombre de produits, les extensions à remplacer et le design font varier le travail. Envoyez-moi l'adresse de votre boutique, je la regarde avant de vous répondre.",
      ],
    ],
  },
  {
    slug: 'creation-site-internet',
    nav: 'Création de site internet',
    title: 'Création de site internet par un freelance – Hudayfa Koujdal',
    description:
      'Création et refonte de site internet par Hudayfa Koujdal, développeur freelance : design, développement Nuxt ou WordPress, vitesse et référencement.',
    serviceType: 'Création de site internet',
    h1: 'Création de site internet par un développeur freelance',
    intro: [
      "Je suis Hudayfa Koujdal, développeur web freelance. Je crée et je refais des sites vitrines : un site qui présente votre activité clairement, s'affiche vite et permet de vous contacter.",
      'Vous parlez directement à la personne qui développe votre site, du premier message aux ajustements après la mise en ligne.',
    ],
    sections: [
      {
        title: 'Deux sites, deux besoins différents',
        list: [
          [
            'Isaac Alpine, un site créé de zéro',
            "Un service de chauffeurs privés à Genève et dans les Alpes. J'ai conçu le design et développé le site avec Nuxt, en français et en anglais, avec une page par destination et un formulaire de demande de réservation. J'ai aussi créé la fiche Google de l'entreprise.",
          ],
          [
            'Amadal, une refonte',
            "Une entreprise de systèmes d'irrigation. Le site est développé en React et relié à WordPress, pour que le client modifie lui-même son contenu. La page d'accueil s'affiche en moins d'une seconde, mesurée avec PageSpeed Insights.",
          ],
        ],
      },
      {
        title: 'Quelle technique pour votre site ?',
        list: [
          [
            'Vous modifiez souvent le contenu',
            'WordPress vous donne un espace d’administration. Il peut être relié à un site développé à part, comme pour Amadal.',
          ],
          [
            'Le contenu change peu',
            'Un site en Nuxt est léger et rapide, sans extensions à mettre à jour.',
          ],
          ['Vous vendez des produits', 'Shopify gère le paiement, les commandes et le stock.'],
        ],
      },
      {
        title: 'Le référencement, dès la construction',
        paragraphs: [
          "Une page par service ou par destination, des titres clairs, un site rapide et lisible sur mobile, un plan du site pour Google : ces bases se posent pendant le développement. Pour une activité locale, la fiche Google de l'entreprise compte aussi beaucoup.",
          'Cela ne garantit pas la première place. Elle dépend aussi de vos concurrents, de vos contenus et des sites qui parlent de vous.',
        ],
      },
    ],
    projects: ['isaac', 'amadal'],
    faq: [
      [
        'Que faut-il préparer ?',
        "Rien d'obligatoire pour en parler. Si vous avez déjà un logo, des photos, des textes, un nom de domaine ou une maquette, dites-le-moi dans le formulaire.",
      ],
      [
        'Pourrai-je modifier le site moi-même ?',
        "Oui, si on le prévoit au départ. C'est ce qui a été mis en place pour Amadal avec WordPress.",
      ],
      [
        'Combien coûte un site ?',
        'Cela dépend du nombre de pages, des langues et des fonctions. Racontez-moi votre projet en quelques lignes et je vous réponds sous 24 heures.',
      ],
    ],
  },
]

export const landingPath = ({ slug }) => `/${slug}`

export const landingFromPath = (pathname) =>
  LANDINGS.find((page) => landingPath(page) === pathname.replace(/\/$/, ''))

/** Page qui développe un service de la section Services de l'accueil. */
export const LANDING_BY_SERVICE = {
  store: LANDINGS[0],
  sales: LANDINGS[0],
  support: LANDINGS[0],
  migration: LANDINGS[1],
  showcase: LANDINGS[2],
}
