import { EASE_OUT, EASE_SPRING, prefersReducedMotion } from '../motion.js'

/**
 * `v-reveal` : un bloc arrive quand il entre à l'écran, une seule fois.
 *
 * `v-reveal="{ from: 'deal', delay: 120 }"`. Le contenu est visible par défaut : seuls les blocs
 * encore sous l'écran au chargement sont masqués, par le script. On anime `translate`, `rotate` et
 * `scale` (et pas `transform`), pour ne pas toucher à l'inclinaison ni aux effets de survol.
 */
const FROM = {
  up: { translate: '0 36px' },
  /** Comme une carte qu'on pose sur la table. */
  deal: { translate: '70px 60px', rotate: '9deg', scale: '0.94' },
  rise: { translate: '0 90px', rotate: '-2.5deg', scale: '0.94' },
  riseAlt: { translate: '0 90px', rotate: '2.5deg', scale: '0.94' },
  left: { translate: '-44px 0' },
  right: { translate: '60px 20px', rotate: '5deg' },
  pop: { scale: '0.7' },
}
const TO = { translate: '0 0', rotate: '0deg', scale: '1' }

const pending = new WeakMap()
let observer = null

const play = (target) => {
  const { from = 'up', delay = 0 } = pending.get(target)
  target.style.opacity = ''
  const timing = { delay, fill: 'backwards' }
  target.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, duration: 350 })
  target.animate([FROM[from], TO], {
    ...timing,
    duration: 750,
    easing: from === 'up' || from === 'left' ? EASE_OUT : EASE_SPRING,
  })
}

const getObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        // Premier passage : ce qui est déjà à l'écran reste affiché, le reste est masqué. La position
        // vient de l'observateur : la mesurer nous-mêmes forcerait la mise en page de tout le site.
        const isHidden = target.style.opacity === '0'
        if (!isIntersecting) target.style.opacity = '0'
        else {
          observer.unobserve(target)
          if (isHidden) play(target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  ))

export const reveal = {
  mounted(el, { value }) {
    if (prefersReducedMotion()) return
    pending.set(el, value ?? {})
    getObserver().observe(el)
  },
  unmounted: (el) => observer?.unobserve(el),
  getSSRProps: () => ({}),
}
