import { ICONS } from './landingIcons.js'

/** Pages de service en anglais. Même structure et mêmes règles que `landing.js`. */
export const LANDINGS_EN = [
  {
    id: 'shopify',
    locale: 'en',
    slug: 'en/freelance-shopify-developer',
    nav: 'Freelance Shopify developer',
    title: 'Freelance Shopify developer – Hudayfa Koujdal',
    description:
      'Hudayfa Koujdal, freelance Shopify developer: new stores, custom theme work, bug fixes and migrations. Four Shopify stores to look at.',
    serviceType: 'Shopify development',
    h1: 'Freelance Shopify developer',
    intro:
      'I’m Hudayfa Koujdal. I build Shopify stores, improve existing ones and fix what doesn’t work, directly in the theme code.',
    scene: 'store',
    need: 'store',
    blocks: [
      {
        type: 'cards',
        eyebrow: 'Your store',
        title: 'What I can do for you',
        items: [
          [
            ICONS.layout,
            'Build your store',
            'From the design to the launch, with sections you can adjust in the editor.',
          ],
          [
            ICONS.brush,
            'Improve your theme',
            'Home page, product page, collections, cart: we rework what needs it, without starting over.',
          ],
          [
            ICONS.plug,
            'Add a feature',
            'Custom-built when the theme settings are no longer enough.',
          ],
          [
            ICONS.bug,
            'Fix a bug',
            'A button that stopped responding, a broken layout, a JavaScript error.',
          ],
          [
            ICONS.move,
            'Move to Shopify',
            'Products, collections, customer reviews and redirects from WooCommerce.',
          ],
        ],
      },
      {
        type: 'projects',
        subtitle: 'Four Shopify stores since November 2025.',
        ids: ['santibe', 'soliferme', 'soraali', 'mudaparis'],
        notes: {
          santibe: 'The cart redesign: its interface and its flow.',
          soliferme: 'The whole home page, built from a supplied design.',
          soraali: 'Fixes for the add-to-cart bugs.',
          mudaparis: 'More than 100 products moved from WooCommerce, with reviews and redirects.',
        },
      },
      {
        type: 'editor',
        title: 'You control everything from your Shopify editor',
        paragraphs: [
          'Every section I code is designed for the theme editor. You had three columns and now you only want two? You change it yourself, without touching the code or calling me.',
          'Columns, colours, text, images, buttons, block order, what to show or hide: your store evolves with you.',
        ],
      },
    ],
    faq: [
      [
        'Can I edit my store myself?',
        'Yes, and not only the text and photos. I add settings for each section in the Shopify editor: number of columns, colours, block order, what to show or hide.',
      ],
      [
        'Can you work on a store that is already live?',
        'Yes. Changes are prepared on a copy of the theme. You check them with a preview link, then we publish.',
      ],
      [
        'Do you work with the Horizon theme?',
        'Yes. I build designs into it, add features, fix bugs and set it up after a migration.',
      ],
      [
        'Do you take small jobs?',
        'Yes. Fixing a single bug or changing a single block is fine too.',
      ],
      [
        'How much does it cost?',
        'It depends on the work. Give me your store’s address in the form: I look at it before I reply.',
      ],
    ],
  },
  {
    id: 'migration',
    locale: 'en',
    slug: 'en/woocommerce-to-shopify-migration',
    nav: 'WooCommerce to Shopify migration',
    title: 'WooCommerce to Shopify migration – Hudayfa Koujdal',
    description:
      'WooCommerce to Shopify migration by a freelance developer: products, collections, reviews and 301 redirects. Your store stays open.',
    serviceType: 'WooCommerce to Shopify migration',
    h1: 'WooCommerce to Shopify migration',
    intro:
      'I’m Hudayfa Koujdal, a freelance web developer. I move your products, collections and reviews, then redirect every old address so your customers and Google can still find you.',
    scene: 'move',
    need: 'platform',
    blocks: [
      {
        type: 'cards',
        eyebrow: 'Your store',
        title: 'What I move for you',
        items: [
          [
            ICONS.tag,
            'Products',
            'Descriptions, prices, variants and images, by export and by script when the catalogue is large.',
          ],
          [
            ICONS.layout,
            'Collections',
            'Your categories become Shopify collections, with the right products inside.',
          ],
          [ICONS.star, 'Customer reviews', 'They follow your products: you don’t start from zero.'],
          [ICONS.move, 'Addresses', 'Every old page is redirected to the new one.'],
        ],
      },
      {
        type: 'code',
        title: 'Every old address leads to the right place',
        paragraphs: [
          'Shopify decides the shape of its addresses: a product is always under /products/, a collection under /collections/. So almost all your URLs change.',
          'A 301 redirect sends visitors to the right page and tells Google about the move. Your rankings can shift for a few weeks, even when everything is done well.',
        ],
        file: 'redirects (example)',
        lines: [
          [['/product/green-tunic']],
          [['  301 → '], ['/products/green-tunic', 1]],
          [['/product-category/tunics']],
          [['  301 → '], ['/collections/tunics', 1]],
          [['/about-us']],
          [['  301 → '], ['/pages/about-us', 1]],
        ],
      },
      {
        type: 'cards',
        eyebrow: 'Before we start',
        title: 'What doesn’t move by itself',
        items: [
          [
            ICONS.key,
            'Passwords',
            'Your customers will need to reactivate their account or sign in with a code sent by email.',
          ],
          [
            ICONS.plug,
            'Plugins',
            'WooCommerce plugins don’t work on Shopify. We decide together which ones to replace.',
          ],
          [
            ICONS.brush,
            'The design',
            'A WordPress theme can’t be transferred: the store is rebuilt on a Shopify theme.',
          ],
          [
            ICONS.page,
            'Posts and pages',
            'Their content has to be moved, then redirected like the products.',
          ],
        ],
      },
      {
        type: 'case',
        id: 'mudaparis',
        text: 'A brand of traditional Moroccan clothing for men, moved from WooCommerce to Shopify.',
      },
    ],
    faq: [
      [
        'Will my store be closed during the migration?',
        'No, it doesn’t need to be. The Shopify store is prepared separately while the old one keeps selling. The domain name is switched at the end.',
      ],
      [
        'Will I lose my Google rankings?',
        'Nobody can guarantee positions on Google. The 301 redirects, and keeping your titles, text and images, greatly reduce the risk.',
      ],
      [
        'How much does a migration cost?',
        'The number of products, the plugins to replace and the design all change the amount of work. Give me your store’s address: I look at it before I reply.',
      ],
    ],
  },
  {
    id: 'website',
    locale: 'en',
    slug: 'en/website-development',
    nav: 'Website development',
    title: 'Freelance website development – Hudayfa Koujdal',
    description:
      'Website development and redesign by Hudayfa Koujdal, freelance developer: design, Nuxt or WordPress development, speed and SEO.',
    serviceType: 'Website development',
    h1: 'Custom website development',
    intro:
      'I’m Hudayfa Koujdal, a freelance web developer. I build websites that present your business clearly, load fast and bring you enquiries. You talk directly to the person building yours.',
    scene: 'device',
    need: 'showcase',
    blocks: [
      {
        type: 'projects',
        sand: true,
        subtitle: 'One website built from scratch and one redesign.',
        ids: ['isaac', 'amadal'],
        notes: {
          isaac:
            'Full design and development, in French and English, with one page per destination and a booking request form.',
          amadal:
            'A React website connected to WordPress, which the client edits themselves. The home page appears in under a second (PageSpeed Insights).',
        },
      },
      { type: 'try' },
      {
        type: 'cards',
        eyebrow: 'Which technology?',
        title: 'We choose based on how you’ll use it',
        items: [
          [
            ICONS.edit,
            'You edit often',
            'WordPress gives you an admin area. It can be connected to a separately built website, as for Amadal.',
          ],
          [
            ICONS.bolt,
            'Content rarely changes',
            'A Nuxt website is light and fast, with no plugins to update.',
          ],
          [ICONS.cart, 'You sell online', 'Shopify handles payments, orders and stock.'],
        ],
      },
    ],
    faq: [
      [
        'Will my website rank well on Google?',
        'The foundations are laid during development: one page per service, clear titles, a fast website and a sitemap for Google. First place also depends on your competitors and on the websites that mention you.',
      ],
      [
        'What should I prepare?',
        'Nothing is required to start talking. If you already have a logo, photos, text, a domain name or a design, tell me in the form.',
      ],
      [
        'Can I edit the website myself?',
        'Yes, if we plan for it from the start. That is what was set up for Amadal with WordPress.',
      ],
      [
        'How much does a website cost?',
        'It depends on the number of pages, the languages and the features. Tell me about your project and I’ll reply within 24 hours.',
      ],
    ],
  },
]
