/** Le visiteur a demandé moins d'animations : on montre directement les états finaux. */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const EASE_OUT = 'cubic-bezier(0.2, 0.9, 0.3, 1)'
export const EASE_SPRING = 'cubic-bezier(0.3, 1.35, 0.5, 1)'
