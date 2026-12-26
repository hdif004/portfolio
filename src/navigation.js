import { LOCALE_PATHS } from './i18n.js'
import { prefersReducedMotion } from './motion.js'
import { settleNow } from './settle.js'

/**
 * Navigation interne commune à l'en-tête, aux boutons, au pied de page et aux icônes du mockup.
 *
 * La hero peut enregistrer une étape à jouer avant de quitter le haut de page (refermer
 * l'ordinateur) : `navigateTo` l'attend, puis fait défiler en douceur jusqu'à la section.
 */
/** Sections du menu, dans l'ordre de la page. */
export const SECTIONS = ['hero', 'about', 'projects', 'services', 'contact']

/** Adresse d'une section. Les pages de service n'ont que le contact : le reste est sur l'accueil. */
export const sectionHref = (id, home, locale) => {
  if (home || id === 'contact') return `#${id}`
  const start = LOCALE_PATHS[locale]
  return id === 'hero' ? start : `${start}#${id}`
}

let beforeLeavingHero = null

/** Enregistre (ou retire, avec `null`) la fonction asynchrone à jouer avant la navigation. */
export const setBeforeLeavingHero = (fn) => {
  beforeLeavingHero = fn
}

export const navigateTo = async (id) => {
  settleNow()
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth'

  if (id === 'hero') {
    window.scrollTo({ top: 0, behavior })
    return
  }

  const target = document.getElementById(id)
  if (!target) return

  if (beforeLeavingHero) await beforeLeavingHero()
  target.scrollIntoView({ behavior })
}
