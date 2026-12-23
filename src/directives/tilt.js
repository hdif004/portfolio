import { prefersReducedMotion } from '../motion.js'

/**
 * `v-tilt` : le bloc suit la souris. Pose `--tx` et `--ty` (de -1 à 1, 0 au centre) ; chaque
 * composant décide quoi en faire dans son CSS. Sans effet au doigt.
 */
export const tilt = {
  mounted(el) {
    if (prefersReducedMotion()) return
    const set = (x, y) => {
      el.style.setProperty('--tx', x.toFixed(3))
      el.style.setProperty('--ty', y.toFixed(3))
    }
    el.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return
      const rect = el.getBoundingClientRect()
      const clamp = (n) => Math.max(-1, Math.min(1, n))
      set(
        clamp(((event.clientX - rect.left) / rect.width) * 2 - 1),
        clamp(((event.clientY - rect.top) / rect.height) * 2 - 1),
      )
    })
    el.addEventListener('pointerleave', () => set(0, 0))
  },
  getSSRProps: () => ({}),
}
