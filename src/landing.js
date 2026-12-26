import { LANDINGS_EN } from './landing.en.js'
import { ICONS } from './landingIcons.js'

/**
 * Pages de service : une URL par recherche visée sur Google. En français ici, en anglais dans
 * `landing.en.js` ; `id` relie les deux versions d'une même page.
 *
 * Seule source des textes, lue par `LandingPage.vue` et par `scripts/seo.mjs`. N'y mettre que des
 * faits vérifiables : les missions citées viennent de la section Réalisations (`projects.items`).
 *
 * `scene` : objet interactif du haut de page. `blocks` : sections, dans l'ordre. `need` : réponse
 * déjà choisie dans le formulaire de contact.
 */
const LANDINGS_FR = [
  {
    id: 'shopify',
    locale: 'fr',
    slug: 'developpeur-shopify-freelance',
    nav: 'Développeur Shopify freelance',
    title: 'Développeur Shopify freelance – Hudayfa Koujdal',
    description:
      'Hudayfa Koujdal, développeur Shopify freelance : création de boutique, thème sur mesure, correction de bugs et migration. Quatre boutiques Shopify à voir.',
    serviceType: 'Développement Shopify',
    h1: 'Développeur Shopify freelance',
    intro:
      'Je suis Hudayfa Koujdal. Je crée des boutiques Shopify, je fais évoluer celles qui existent et je corrige ce qui ne marche pas, directement dans le code du thème.',
    scene: 'store',
    need: 'store',
    blocks: [
      {
        type: 'cards',
        eyebrow: 'Votre boutique',
        title: 'Ce que je peux faire pour vous',
        items: [
          [
            ICONS.layout,
            'Créer votre boutique',
            "De la maquette à la mise en ligne, avec des sections réglables depuis l'éditeur.",
          ],
          [
            ICONS.brush,
            'Faire évoluer le thème',
            "Page d'accueil, page produit, collections, panier : on reprend ce qui doit l'être, sans tout refaire.",
          ],
          [
            ICONS.plug,
            'Ajouter une fonctionnalité',
            'Développée sur mesure quand les réglages du thème ne suffisent plus.',
          ],
          [
            ICONS.bug,
            'Corriger un bug',
            'Un bouton qui ne répond plus, un affichage cassé, une erreur JavaScript.',
          ],
          [
            ICONS.move,
            'Migrer vers Shopify',
            'Produits, collections, avis clients et redirections depuis WooCommerce.',
          ],
        ],
      },
      {
        type: 'projects',
        subtitle: 'Quatre boutiques Shopify depuis novembre 2025.',
        ids: ['santibe', 'soliferme', 'soraali', 'mudaparis'],
        notes: {
          santibe: 'La refonte du panier : son interface et son parcours.',
          soliferme: "Toute la page d'accueil, réalisée à partir d'une maquette fournie.",
          soraali: "La correction des bugs à l'ajout au panier.",
          mudaparis:
            'Plus de 100 produits transférés de WooCommerce, avec les avis et les redirections.',
        },
      },
      {
        type: 'editor',
        title: 'Tout se règle depuis votre éditeur Shopify',
        paragraphs: [
          "Chaque section que je code est pensée pour l'éditeur de thème. Vous aviez trois colonnes et vous n'en voulez plus que deux ? Vous le changez vous-même, sans toucher au code et sans m'appeler.",
          'Colonnes, couleurs, textes, images, boutons, ordre des blocs, éléments à afficher ou à masquer : votre boutique évolue avec vous.',
        ],
      },
    ],
    faq: [
      [
        'Pourrai-je modifier ma boutique moi-même ?',
        "Oui, et pas seulement les textes et les photos. Je prévois les réglages de chaque section dans l'éditeur Shopify : nombre de colonnes, couleurs, ordre des blocs, éléments à afficher ou non.",
      ],
      [
        'Pouvez-vous intervenir sur une boutique déjà en ligne ?',
        "Oui. Les modifications se préparent sur une copie du thème. Vous les vérifiez avec un lien d'aperçu, puis on publie.",
      ],
      [
        'Travaillez-vous avec le thème Horizon ?',
        "Oui. J'y intègre des maquettes, j'ajoute des fonctions, je corrige des bugs et je le configure après une migration.",
      ],
      [
        'Prenez-vous les petites missions ?',
        'Oui. Corriger un seul bug ou modifier un seul bloc, cela me va aussi.',
      ],
      [
        'Combien coûte une intervention ?',
        "Cela dépend du travail demandé. Donnez-moi l'adresse de votre boutique dans le formulaire : je la regarde avant de vous répondre.",
      ],
    ],
  },
  {
    id: 'migration',
    locale: 'fr',
    slug: 'migration-woocommerce-shopify',
    nav: 'Migration WooCommerce vers Shopify',
    title: 'Migration WooCommerce vers Shopify – Hudayfa Koujdal',
    description:
      'Migration de WooCommerce vers Shopify par un développeur freelance : produits, collections, avis et redirections 301. Votre boutique reste ouverte.',
    serviceType: 'Migration WooCommerce vers Shopify',
    h1: 'Migration WooCommerce vers Shopify',
    intro:
      'Je suis Hudayfa Koujdal, développeur web freelance. Je transfère vos produits, vos collections et vos avis, puis je redirige chaque ancienne adresse pour que vos clients et Google vous retrouvent.',
    scene: 'move',
    need: 'platform',
    blocks: [
      {
        type: 'cards',
        eyebrow: 'Votre boutique',
        title: 'Ce que je déménage pour vous',
        items: [
          [
            ICONS.tag,
            'Les produits',
            'Fiches, prix, variantes et images, par export et par script quand le catalogue est grand.',
          ],
          [
            ICONS.layout,
            'Les collections',
            'Vos catégories deviennent des collections Shopify, avec les bons produits dedans.',
          ],
          [
            ICONS.star,
            'Les avis clients',
            'Ils suivent vos produits : vous ne repartez pas de zéro.',
          ],
          [ICONS.move, 'Les adresses', 'Chaque ancienne page est redirigée vers la nouvelle.'],
        ],
      },
      {
        type: 'code',
        title: 'Chaque ancienne adresse mène au bon endroit',
        paragraphs: [
          'Shopify impose la forme de ses adresses : un produit est toujours sous /products/, une collection sous /collections/. Presque toutes vos pages changent donc d’URL.',
          'Une redirection 301 envoie le visiteur sur la bonne page et prévient Google du déménagement. Vos positions peuvent bouger quelques semaines, même quand tout est bien fait.',
        ],
        file: 'redirections (exemple)',
        lines: [
          [['/produit/tunique-verte']],
          [['  301 → '], ['/products/tunique-verte', 1]],
          [['/categorie-produit/tuniques']],
          [['  301 → '], ['/collections/tuniques', 1]],
          [['/a-propos']],
          [['  301 → '], ['/pages/a-propos', 1]],
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Avant de commencer',
        title: 'Ce qui ne se transfère pas tout seul',
        items: [
          [
            ICONS.key,
            'Les mots de passe',
            'Vos clients devront réactiver leur compte ou se connecter avec un code reçu par e-mail.',
          ],
          [
            ICONS.plug,
            'Les extensions',
            'Celles de WooCommerce ne marchent pas sur Shopify. On décide ensemble lesquelles remplacer.',
          ],
          [
            ICONS.brush,
            'Le design',
            'Un thème WordPress ne se transfère pas : la boutique est remontée sur un thème Shopify.',
          ],
          [
            ICONS.page,
            'Les articles et les pages',
            'Leur contenu est à reprendre, puis à rediriger comme les produits.',
          ],
        ],
      },
      {
        type: 'case',
        id: 'mudaparis',
        text: 'Une marque de tenues traditionnelles marocaines pour hommes, passée de WooCommerce à Shopify.',
      },
    ],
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
        "Le nombre de produits, les extensions à remplacer et le design font varier le travail. Donnez-moi l'adresse de votre boutique : je la regarde avant de vous répondre.",
      ],
    ],
  },
  {
    id: 'website',
    locale: 'fr',
    slug: 'creation-site-internet',
    nav: 'Création de site internet',
    title: 'Création de site internet par un freelance – Hudayfa Koujdal',
    description:
      'Création et refonte de site internet par Hudayfa Koujdal, développeur freelance : design, développement Nuxt ou WordPress, vitesse et référencement.',
    serviceType: 'Création de site internet',
    h1: 'Création de site internet sur mesure',
    intro:
      "Je suis Hudayfa Koujdal, développeur web freelance. Je crée des sites qui présentent votre activité clairement, s'affichent vite et vous apportent des demandes. Vous parlez directement à la personne qui développe le vôtre.",
    scene: 'device',
    need: 'showcase',
    blocks: [
      {
        type: 'projects',
        sand: true,
        subtitle: 'Un site créé de zéro et une refonte.',
        ids: ['isaac', 'amadal'],
        notes: {
          isaac:
            'Design et développement complets, en français et en anglais, avec une page par destination et un formulaire de réservation.',
          amadal:
            "Un site React relié à WordPress, que le client modifie lui-même. L'accueil s'affiche en moins d'une seconde (PageSpeed Insights).",
        },
      },
      { type: 'try' },
      {
        type: 'cards',
        eyebrow: 'Quelle technique ?',
        title: 'On choisit selon votre usage',
        items: [
          [
            ICONS.edit,
            'Vous modifiez souvent',
            "WordPress vous donne un espace d'administration. Il peut être relié à un site développé à part, comme pour Amadal.",
          ],
          [
            ICONS.bolt,
            'Le contenu change peu',
            'Un site en Nuxt est léger et rapide, sans extensions à mettre à jour.',
          ],
          [
            ICONS.cart,
            'Vous vendez en ligne',
            'Shopify gère le paiement, les commandes et le stock.',
          ],
        ],
      },
    ],
    faq: [
      [
        'Mon site sera-t-il bien référencé ?',
        'Les bases sont posées pendant le développement : une page par service, des titres clairs, un site rapide et un plan du site pour Google. La première place, elle, dépend aussi de vos concurrents et des sites qui parlent de vous.',
      ],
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
        'Cela dépend du nombre de pages, des langues et des fonctions. Racontez-moi votre projet et je vous réponds sous 24 heures.',
      ],
    ],
  },
]

export const LANDINGS = [...LANDINGS_FR, ...LANDINGS_EN]

export const landingPath = ({ slug }) => `/${slug}`

export const landingFromPath = (pathname) =>
  LANDINGS.find((page) => landingPath(page) === pathname.replace(/\/$/, ''))

export const landingsIn = (locale) => LANDINGS.filter((page) => page.locale === locale)

/** Adresse de la même page dans chaque langue : `{ fr, en }`. */
export const landingPaths = ({ id }) =>
  Object.fromEntries(
    LANDINGS.filter((page) => page.id === id).map((page) => [page.locale, landingPath(page)]),
  )

/** Page qui développe un service de la section Services de l'accueil. */
const BY_SERVICE = {
  store: 'shopify',
  sales: 'shopify',
  support: 'shopify',
  migration: 'migration',
  showcase: 'website',
}
export const landingForService = (service, locale) =>
  landingsIn(locale).find(({ id }) => id === BY_SERVICE[service])
