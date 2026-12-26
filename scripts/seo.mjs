/**
 * Métadonnées par langue, injectées dans le <head> de chaque page pré-rendue.
 *
 * Une URL par langue : `/` (français, langue par défaut) et `/en` (anglais). Chaque page déclare
 * son propre `canonical` et les deux pages se référencent mutuellement via `hreflang`, pour que
 * Google indexe les deux versions et serve la bonne selon la langue de l'internaute.
 */
import { landingPath, landingPaths } from '../src/landing.js'

export const SITE = 'https://devay.dev'

export const PAGES = {
  fr: {
    path: '/',
    url: `${SITE}/`,
    image: `${SITE}/og-image.jpg`,
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    inLanguage: 'fr-FR',
  },
  en: {
    path: '/en',
    url: `${SITE}/en`,
    image: `${SITE}/og-image-en.jpg`,
    htmlLang: 'en',
    ogLocale: 'en_US',
    inLanguage: 'en',
  },
}

const SAME_AS = [
  'https://github.com/hdif004',
  'https://www.linkedin.com/in/hudayfa-koujdal-930068258/',
  'https://www.codeur.com/-hudayfak',
  'https://www.collective.work/profile/hudayfa-koujdal',
  'https://contra.com/hudayfa_koujdal_wasfbpje',
]
const EMAIL = 'mailto:hudayfa.k.pro@gmail.com'

const TEXT = {
  fr: {
    title: 'Hudayfa Koujdal – Développeur web freelance Shopify',
    description:
      'Hudayfa Koujdal, développeur web freelance : boutiques Shopify, sites WordPress et applications internes sur mesure. Six clients depuis novembre 2025.',
    ogDescription:
      'Migrations, refontes et corrections sur Shopify et WordPress. Six clients depuis novembre 2025.',
    imageAlt:
      'Hudayfa Koujdal, développeur web freelance : boutiques, sites et applications internes',
    jobTitle: 'Développeur web freelance',
    personDescription:
      'Hudayfa Koujdal est un développeur web freelance. Il réalise des migrations, des refontes et des corrections sur Shopify et WordPress, et propose des applications internes sur mesure, comme un CRM.',
    serviceName: 'Hudayfa Koujdal – Développeur web freelance',
    knowsAbout: [
      'Shopify',
      'Liquid',
      'JavaScript',
      'Tailwind CSS',
      'WordPress',
      'WooCommerce',
      'Migration WooCommerce vers Shopify',
      'WordPress headless',
      'SEO et performance',
      'Vue.js',
      'Nuxt',
    ],
    serviceType: [
      'Création de boutiques en ligne sur mesure',
      'Migration de boutique, par exemple WooCommerce vers Shopify',
      'Amélioration de boutiques Shopify : panier et page produit',
      'Création de sites vitrines',
      'Développement d’applications internes sur mesure, par exemple un CRM',
      'Dépannage et suivi de boutiques en ligne',
    ],
    university: 'Université de Limoges',
    noscript: {
      heading: 'Hudayfa Koujdal – Développeur web freelance',
      intro:
        'Hudayfa Koujdal est un développeur web freelance. Il réalise des migrations, des refontes et des corrections sur Shopify et WordPress, et propose des applications internes sur mesure, comme un CRM.',
      contact:
        "Ce portfolio nécessite JavaScript pour l'affichage complet. Vous pouvez me contacter directement :",
    },
  },
  en: {
    title: 'Hudayfa Koujdal – Freelance Shopify web developer',
    description:
      'Hudayfa Koujdal, freelance web developer: Shopify stores, WordPress sites and custom internal apps. Six clients since November 2025.',
    ogDescription:
      'Migrations, redesigns and fixes on Shopify and WordPress. Six clients since November 2025.',
    imageAlt: 'Hudayfa Koujdal, freelance web developer: stores, websites and internal apps',
    jobTitle: 'Freelance web developer',
    personDescription:
      'Hudayfa Koujdal is a freelance web developer. He handles migrations, redesigns and fixes on Shopify and WordPress, and offers custom internal apps, such as a CRM.',
    serviceName: 'Hudayfa Koujdal – Freelance web developer',
    knowsAbout: [
      'Shopify',
      'Liquid',
      'JavaScript',
      'Tailwind CSS',
      'WordPress',
      'WooCommerce',
      'WooCommerce to Shopify migration',
      'Headless WordPress',
      'SEO and performance',
      'Vue.js',
      'Nuxt',
    ],
    serviceType: [
      'Custom online store development',
      'Store migration, such as WooCommerce to Shopify',
      'Shopify store improvements: cart and product page',
      'Business website development',
      'Custom internal app development, such as a CRM',
      'Online store fixes and support',
    ],
    university: 'University of Limoges',
    noscript: {
      heading: 'Hudayfa Koujdal – Freelance web developer',
      intro:
        'Hudayfa Koujdal is a freelance web developer. He handles migrations, redesigns and fixes on Shopify and WordPress, and offers custom internal apps, such as a CRM.',
      contact: 'This portfolio needs JavaScript to display fully. You can contact me directly:',
    },
  },
}

const escapeAttr = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function jsonLd(locale) {
  const page = PAGES[locale]
  const t = TEXT[locale]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE}/#hudayfa`,
        name: 'Hudayfa Koujdal',
        givenName: 'Hudayfa',
        familyName: 'Koujdal',
        url: `${SITE}/`,
        image: page.image,
        email: EMAIL,
        jobTitle: t.jobTitle,
        description: t.personDescription,
        knowsAbout: t.knowsAbout,
        knowsLanguage: ['fr', 'en'],
        alumniOf: { '@type': 'CollegeOrUniversity', name: t.university },
        sameAs: SAME_AS,
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE}/#service`,
        name: t.serviceName,
        url: page.url,
        image: page.image,
        founder: { '@id': `${SITE}/#hudayfa` },
        provider: { '@id': `${SITE}/#hudayfa` },
        email: EMAIL,
        availableLanguage: ['fr', 'en'],
        serviceType: t.serviceType,
        sameAs: SAME_AS,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: 'Hudayfa Koujdal',
        alternateName: 'DevAy',
        inLanguage: [PAGES.fr.inLanguage, PAGES.en.inLanguage],
        publisher: { '@id': `${SITE}/#hudayfa` },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${page.url}#webpage`,
        url: page.url,
        name: t.title,
        description: t.description,
        inLanguage: page.inLanguage,
        isPartOf: { '@id': `${SITE}/#website` },
        mainEntity: { '@id': `${SITE}/#hudayfa` },
      },
    ],
  }
}

/** Balises SEO du <head> pour une langue donnée. */
export function renderHead(locale) {
  const page = PAGES[locale]
  const t = TEXT[locale]
  const other = locale === 'fr' ? PAGES.en : PAGES.fr
  const a = escapeAttr

  return `<title>${a(t.title)}</title>
    <meta name="description" content="${a(t.description)}" />
    <meta name="author" content="Hudayfa Koujdal" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${page.url}" />
    <link rel="alternate" hreflang="fr" href="${PAGES.fr.url}" />
    <link rel="alternate" hreflang="en" href="${PAGES.en.url}" />
    <link rel="alternate" hreflang="x-default" href="${PAGES.fr.url}" />
    <meta name="theme-color" content="#fbfaf6" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Hudayfa Koujdal" />
    <meta property="og:url" content="${page.url}" />
    <meta property="og:title" content="${a(t.title)}" />
    <meta property="og:description" content="${a(t.ogDescription)}" />
    <meta property="og:image" content="${page.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${a(t.imageAlt)}" />
    <meta property="og:locale" content="${page.ogLocale}" />
    <meta property="og:locale:alternate" content="${other.ogLocale}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${a(t.title)}" />
    <meta name="twitter:description" content="${a(t.ogDescription)}" />
    <meta name="twitter:image" content="${page.image}" />
    <meta name="twitter:image:alt" content="${a(t.imageAlt)}" />

    <script type="application/ld+json">${JSON.stringify(jsonLd(locale)).replace(/</g, '\\u003c')}</script>`
}

/** Balises SEO d'une page de service (voir `src/landing.js`). */
export function renderLandingHead(landing) {
  const url = `${SITE}${landingPath(landing)}`
  const home = PAGES[landing.locale]
  const other = landing.locale === 'fr' ? PAGES.en : PAGES.fr
  const paths = landingPaths(landing)
  const image = home.image
  const a = escapeAttr
  const person = {
    '@type': 'Person',
    '@id': `${SITE}/#hudayfa`,
    name: 'Hudayfa Koujdal',
    url: `${SITE}/`,
  }
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: landing.title,
        description: landing.description,
        inLanguage: home.inLanguage,
        isPartOf: { '@id': `${SITE}/#website` },
        author: person,
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        url,
        name: landing.h1,
        serviceType: landing.serviceType,
        description: landing.description,
        provider: { '@id': `${SITE}/#hudayfa` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: landing.locale === 'fr' ? 'Accueil' : 'Home', item: home.url },
          { '@type': 'ListItem', position: 2, name: landing.nav, item: url },
        ],
      },
    ],
  }

  return `<title>${a(landing.title)}</title>
    <meta name="description" content="${a(landing.description)}" />
    <meta name="author" content="Hudayfa Koujdal" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="fr" href="${SITE}${paths.fr}" />
    <link rel="alternate" hreflang="en" href="${SITE}${paths.en}" />
    <link rel="alternate" hreflang="x-default" href="${SITE}${paths.fr}" />
    <meta name="theme-color" content="#fbfaf6" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Hudayfa Koujdal" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${a(landing.title)}" />
    <meta property="og:description" content="${a(landing.description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${a(TEXT[landing.locale].imageAlt)}" />
    <meta property="og:locale" content="${home.ogLocale}" />
    <meta property="og:locale:alternate" content="${other.ogLocale}" />
    <meta name="twitter:card" content="summary_large_image" />

    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`
}

/** Contenu de secours affiché sans JavaScript. */
export function renderNoscript(locale) {
  const n = TEXT[locale].noscript
  return `<noscript>
      <div style="max-width: 46rem; margin: 3rem auto; padding: 0 1.5rem; font-family: system-ui, sans-serif; line-height: 1.6">
        <p style="font-size: 1.5rem; font-weight: 700">${n.heading}</p>
        <p>${n.intro}</p>
        <p>${n.contact} <a href="mailto:hudayfa.k.pro@gmail.com">hudayfa.k.pro@gmail.com</a></p>
      </div>
    </noscript>`
}
