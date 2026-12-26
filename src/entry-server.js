// Point d'entrée du pré-rendu : produit le HTML statique servi aux visiteurs et aux crawlers.
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import App from './App.vue'
import LandingPage from './LandingPage.vue'
import { createAppI18n, DEFAULT_LOCALE } from './i18n'
import { pauseOffscreen } from './directives/pauseOffscreen'
import { reveal } from './directives/reveal'
import { tilt } from './directives/tilt'

export async function render(locale = DEFAULT_LOCALE, page = null) {
  const app = createSSRApp(page ? LandingPage : App, page && { page })
  app.use(createAppI18n(locale))
  app.directive('pause-offscreen', pauseOffscreen)
  app.directive('reveal', reveal)
  app.directive('tilt', tilt)
  return renderToString(app)
}
