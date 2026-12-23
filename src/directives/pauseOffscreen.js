/**
 * `v-pause-offscreen` : met en pause les animations CSS d'un bloc tant qu'il n'est pas à l'écran
 * (voir `.is-offscreen` dans main.css).
 */
let observer = null

const getObserver = () =>
  (observer ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('is-offscreen', !isIntersecting)
    }
  }))

export const pauseOffscreen = {
  mounted: (el) => getObserver().observe(el),
  unmounted: (el) => observer?.unobserve(el),
  getSSRProps: () => ({}),
}
