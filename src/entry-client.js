// Point d'entrée navigateur : hydrate le HTML pré-rendu.
import './assets/main.css'
import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import LandingPage from './LandingPage.vue'
import { createAppI18n, detectLocale } from './i18n'
import { landingFromPath } from './landing.js'
import { pauseOffscreen } from './directives/pauseOffscreen'
import { reveal } from './directives/reveal'
import { tilt } from './directives/tilt'
import { inject } from '@vercel/analytics'
import { settleGradually } from './settle.js'

// Ancienne préférence de thème, du temps du mode sombre : on nettoie le navigateur du visiteur.
try {
  localStorage.removeItem('theme')
} catch {
  // Stockage indisponible (navigation privée stricte) : rien à nettoyer.
}

// En développement, la page n'est pas pré-rendue : il n'y a rien à hydrater.
const root = document.getElementById('app')
const create = root.hasChildNodes() ? createSSRApp : createApp

const page = landingFromPath(window.location.pathname)

create(page ? LandingPage : App, page && { page })
  .use(createAppI18n(detectLocale()))
  .directive('pause-offscreen', pauseOffscreen)
  .directive('reveal', reveal)
  .directive('tilt', tilt)
  .mount(root)

// Vercel Web Analytics : uniquement côté navigateur, après l'hydratation.
inject()

settleGradually()
