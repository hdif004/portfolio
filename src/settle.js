/**
 * Au chargement, les sections sous la hero ne sont pas mises en page (`content-visibility`, dans
 * main.css) : l'accueil s'affiche et répond plus vite. On les prépare ensuite une par une, pendant
 * les temps libres, pour que leurs vraies hauteurs soient connues avant toute navigation.
 */
const waiting = () => [...document.querySelectorAll('main > section:not(#hero, .is-settled)')]

const whenIdle = (callback) =>
  'requestIdleCallback' in window
    ? requestIdleCallback(callback, { timeout: 500 })
    : setTimeout(callback, 50)

export const settleGradually = () =>
  whenIdle(() => {
    const [next] = waiting()
    if (!next) return
    next.classList.add('is-settled')
    settleGradually()
  })

/** Avant un défilement vers une section : tout doit être à sa place. */
export const settleNow = () => waiting().forEach((section) => section.classList.add('is-settled'))
