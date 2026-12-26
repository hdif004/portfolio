import { onBeforeUnmount, onMounted } from 'vue'
import { prefersReducedMotion } from '../motion.js'

/**
 * Joue une petite séquence quand un bloc arrive à l'écran, une seule fois.
 *
 * `run(after)` : `after(ms, fn)` programme une étape. `skip` : état final, si le visiteur a demandé
 * moins d'animations. Renvoie `{ play, stop }` pour rejouer ou interrompre.
 */
export function usePlayOnView(el, run, skip) {
  let timers = []
  let observer

  const stop = () => {
    timers.forEach(clearTimeout)
    timers = []
  }
  const play = () => {
    stop()
    if (prefersReducedMotion()) return skip()
    run((delay, step) => timers.push(setTimeout(step, delay)))
  }

  onMounted(() => {
    observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return
        observer.disconnect()
        play()
      },
      { threshold: 0.35 },
    )
    observer.observe(el.value)
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    stop()
  })

  return {
    play,
    stop: () => {
      observer?.disconnect()
      stop()
    },
  }
}
