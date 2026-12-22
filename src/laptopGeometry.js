/**
 * Géométrie du laptop, dans une seule unité : `u` = 1 % de la largeur du capot.
 *
 * Le châssis (clavier, trackpad, tranche avant) ne bouge jamais : il est projeté ici une fois pour
 * toutes et dessiné en SVG, donc net à toute densité d'écran. Seul le capot tourne, en 3D CSS, avec
 * exactement la même perspective (`PERSPECTIVE` et `EYE`, repris en variables CSS par le composant).
 *
 * Repère : x part du centre, y va de la charnière vers le visiteur, h est la hauteur au-dessus du
 * plan du clavier. L'œil est à `EYE` au-dessus de la charnière et à `PERSPECTIVE` devant elle.
 */
export const PERSPECTIVE = 420
export const EYE = 76
export const LID_HEIGHT = 65
export const LID_THICKNESS = 1.15
export const LID_RADIUS = 2.4
const BASE_THICKNESS = 2.1
const DEPTH = LID_HEIGHT
const HALF = 50

const project = (x, y, h = 0) => {
  const scale = PERSPECTIVE / (PERSPECTIVE - y)
  return [50 + x * scale, LID_HEIGHT - EYE + (EYE - h) * scale]
}

/** Bas du châssis à l'écran : hauteur totale de l'ordinateur. */
export const TOTAL_HEIGHT = project(0, DEPTH, -BASE_THICKNESS)[1]

const toPath = (points, close = true) =>
  `M${points.map((p) => p.map((n) => +n.toFixed(2)).join(' ')).join('L')}${close ? 'Z' : ''}`

const corner = (cx, cy, r, from, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + (90 * i) / steps) * Math.PI) / 180
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]
  })

/** Contour d'un rectangle arrondi posé sur le plan du clavier. */
const outline = (x0, y0, x1, y1, r, steps = 8) => [
  ...corner(x0 + r, y0 + r, r, 180, steps),
  ...corner(x1 - r, y0 + r, r, 270, steps),
  ...corner(x1 - r, y1 - r, r, 0, steps),
  ...corner(x0 + r, y1 - r, r, 90, steps),
]

const flat = (points, h = 0) => toPath(points.map(([x, y]) => project(x, y, h)))

/* ---------- Châssis ---------- */

const R = LID_RADIUS
/** Arête avant, de la gauche vers la droite, coins compris. */
const frontEdge = [
  ...corner(-HALF + R, DEPTH - R, R, 90, 10).reverse(),
  ...corner(HALF - R, DEPTH - R, R, 0, 10).reverse(),
]

const top = toPath([[-HALF, 0], ...frontEdge, [HALF, 0]].map(([x, y]) => project(x, y)))

const front = toPath([
  ...frontEdge.map(([x, y]) => project(x, y)),
  ...[...frontEdge].reverse().map(([x, y]) => project(x, y, -BASE_THICKNESS)),
])

const edge = toPath(
  frontEdge.map(([x, y]) => project(x, y)),
  false,
)

/** Encoche pour ouvrir le capot : une demi-pilule creusée dans la tranche. */
const notch = toPath([
  ...[-8.5, 8.5].map((x) => project(x, DEPTH)),
  ...corner(7.6, 0, 0.9, 0, 6).map(([x, d]) => project(x, DEPTH, -d)),
  ...corner(-7.6, 0, 0.9, 90, 6).map(([x, d]) => project(x, DEPTH, -d)),
])

/* ---------- Clavier ---------- */

const KEYBOARD = { x: 41, top: 5.2, gap: 0.62, rowGap: 1.25 }
/** Largeur relative des touches, rangée par rangée (fonctions, puis de haut en bas). */
const ROWS = [
  { height: 2.5, keys: Array(14).fill(1) },
  { height: 4.3, keys: [...Array(13).fill(1), 1.7] },
  { height: 4.3, keys: [1.6, ...Array(12).fill(1), 1.1] },
  { height: 4.3, keys: [1.85, ...Array(11).fill(1), 1.85] },
  { height: 4.3, keys: [2.4, ...Array(10).fill(1), 2.3] },
  { height: 4.3, keys: [1, 1, 1, 1.25, 5.6, 1.25, 1, 1, 1] },
]
const KEY_HEIGHT = 0.13

let y = KEYBOARD.top
const keys = []
for (const row of ROWS) {
  const units = row.keys.reduce((sum, width) => sum + width, 0)
  const unit = (KEYBOARD.x * 2 - KEYBOARD.gap * (row.keys.length - 1)) / units
  let x = -KEYBOARD.x
  for (const width of row.keys) {
    keys.push(outline(x, y, x + width * unit, y + row.height, 0.55, 2))
    x += width * unit + KEYBOARD.gap
  }
  y += row.height + KEYBOARD.rowGap
}
const keyboardBottom = y - KEYBOARD.rowGap
const PAD = 0.75

export const chassis = {
  top,
  front,
  edge,
  notch,
  hinge: flat(outline(-37, 0, 37, 2, 0.4, 3)),
  well: flat(
    outline(-KEYBOARD.x - PAD, KEYBOARD.top - PAD, KEYBOARD.x + PAD, keyboardBottom + PAD, 1.2),
  ),
  keySides: keys.map((key) => flat(key)).join(''),
  keyTops: keys.map((key) => flat(key, KEY_HEIGHT)).join(''),
  trackpad: flat(outline(-20, keyboardBottom + 4, 20, DEPTH - 4, 1.5)),
}

/* ---------- Coins du capot ---------- */

/**
 * Un coin arrondi a une épaisseur : on l'approche par de petites facettes verticales. `shade` va de
 * 0 (de profil) à 1 (face au visiteur) et règle leur luminosité.
 */
const FACETS = 6
export const lidFacets = [1, -1].flatMap((side) =>
  Array.from({ length: FACETS }, (_, i) => {
    const angle = 90 + (90 * (i + 0.5)) / FACETS
    return {
      side,
      angle: side * angle,
      shade: +Math.sin(((angle - 90) * Math.PI) / 180).toFixed(3),
    }
  }),
)
