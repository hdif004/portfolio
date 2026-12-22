<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersReducedMotion } from '../motion.js'

/**
 * Le laptop du formulaire de contact : son écran dessine le projet au fil des réponses. Le besoin
 * choisit le type de page, chaque case cochée ajoute ou répare quelque chose, et ce qui est tapé
 * s'écrit en direct. Purement décoratif : le formulaire dit déjà tout.
 */
const props = defineProps({
  answers: { type: Object, required: true },
  /** Clé de la question affichée (`need`, `ready`, `site`…). */
  question: { type: String, required: true },
  step: { type: Number, required: true },
  status: { type: String, required: true },
  /** Besoin survolé à la souris, montré avant même d'être choisi. */
  preview: { type: String, default: '' },
})

/** Couleur principale, couleur douce, couleur du ciel. */
const GREEN = ['#2f5d3a', '#dfe9d9', '#b9d3ae']
const CLAY = ['#b4532f', '#f6e4da', '#f0c3a5']
const BLUE = ['#34508c', '#e0e7f5', '#b4c6ea']
const PLUM = ['#7a4a7e', '#f0e3f1', '#dcbbdf']
const OLD = ['#85857c', '#e9e7dd', '#cfcdc0']
/** Pour chaque besoin : ses trois cartes (produit ou service), ses couleurs, et celles du « beau design ». */
const PAGES = {
  store: { cards: 'ppp', colors: [CLAY, PLUM] },
  showcase: { cards: 'sss', colors: [BLUE, GREEN] },
  both: { cards: 'spp', colors: [PLUM, CLAY] },
  app: { cards: '', colors: [GREEN, GREEN] },
  improve: { cards: 'sss', colors: [GREEN, BLUE], old: true, broken: true },
  platform: { cards: 'ppp', colors: [BLUE, PLUM], old: true },
  fix: { cards: 'sss', colors: [CLAY, BLUE], old: true, broken: true },
  other: { cards: 'sss', colors: [GREEN, CLAY] },
}
/** Où va le curseur quand un choix est fait. */
const SPOTS = {
  logo: [22, 31],
  photos: [246, 84],
  texts: [96, 66],
  domain: [206, 10],
  design: [44, 102],
  sell: [262, 30],
  bugs: [246, 84],
  dated: [96, 66],
  clients: [108, 82],
  orders: [194, 82],
  planning: [280, 82],
  invoices: [108, 156],
  team: [236, 156],
}
/** Vignettes autour de l'écran : place et icône de chaque priorité ou problème. */
const STICKERS = {
  sell: [6, 34, 'cart'],
  design: [390, 26, 'colors'],
  google: [0, 100, 'search'],
  leads: [396, 88, 'mail'],
  easy: [388, 150, 'toggles'],
  sales: [6, 34, 'chart'],
  slow: [390, 26, 'gauge'],
  dated: [0, 100, 'colors'],
  bugs: [396, 88, 'check'],
  hard: [388, 150, 'toggles'],
}
const KEYS = [0, 1, 2].flatMap((row) =>
  Array.from({ length: 13 }, (_, i) => {
    const width = 296 + row * 11
    return { x: 230 - width / 2 + (i * width) / 13, y: 223.4 + row * 4.4, w: width / 13 - 2.4 }
  }),
)

const { t } = useI18n()
const scene = ref(null)
const waiting = ref(false)

const has = (key, id) => props.answers[key].includes(id)
const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)

const isSent = computed(() => props.status === 'sent')
/** À partir du délai, tout ce qui manquait est là : c'est le site terminé. */
const isComplete = computed(() => props.step >= 3)
const need = computed(() => props.preview || props.answers.need)
const page = computed(() => PAGES[need.value])
const isOld = computed(() => page.value?.old && !isComplete.value && !has('problems', 'dated'))
const isBroken = computed(() => page.value?.broken && !isComplete.value && !has('problems', 'bugs'))
const hasPhoto = computed(
  () => page.value && (page.value.old || isComplete.value || has('ready', 'photos')),
)
const hasTexts = computed(
  () => page.value && (page.value.old || isComplete.value || has('ready', 'texts')),
)
const hasLogo = computed(
  () => page.value && (page.value.old || isComplete.value || has('ready', 'logo')),
)
const hasCart = computed(() => page.value?.cards.includes('p') || has('goals', 'sell'))
const inCart = computed(() => has('goals', 'sell') || has('problems', 'sales'))
const colors = computed(() => {
  if (isOld.value) return OLD
  const isStyled = has('goals', 'design') || has('ready', 'design')
  return (page.value?.colors ?? [GREEN])[isStyled ? 1 : 0]
})

const brand = computed(() => clip(props.answers.brand.trim(), 15))
/** Adresse du site : celle qui est tapée, sinon un exemple avec la marque si le domaine existe. */
const address = computed(() => {
  const typed = props.answers.site.trim().replace(/^https?:\/\//, '')
  // La fin est la partie en train d'être tapée : c'est elle qu'on garde.
  if (typed) return typed.length > 34 ? `…${typed.slice(-33)}` : typed
  if (!has('ready', 'domain')) return ''
  const slug = props.answers.brand
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return clip(`${slug || t('contact.screen.domain')}.com`, 34)
})

/** L'idée, coupée en lignes : on garde les dernières, là où le visiteur écrit. */
const ideaLines = computed(() => {
  const lines = ['']
  for (const word of props.answers.idea.trim().split(/\s+/)) {
    for (const part of word.match(/.{1,24}/gu) ?? []) {
      const joined = `${lines.at(-1)} ${part}`.trim()
      if (joined.length <= 27) lines[lines.length - 1] = joined
      else lines.push(part)
    }
  }
  return lines.slice(-5)
})
const heroTitle = computed(() => clip(props.answers.idea.trim().replace(/\s+/g, ' '), 20))

const stickers = computed(() =>
  props.step === 2 && !isSent.value
    ? [...props.answers.goals, ...props.answers.problems].map((id) => {
        const [x, y, icon] = STICKERS[id]
        return { id, x, y, icon }
      })
    : [],
)
/** Jours remplis sur le petit calendrier. */
const days = computed(() => ({ asap: 1, month: 4, quarter: 12 })[props.answers.timing] ?? 0)
const visitor = computed(() => ({
  name: clip(props.answers.firstName.trim(), 13),
  reach: clip(props.answers.reach.trim(), 21),
}))

/* ---------- Curseur et clavier ---------- */

const spot = ref([150, 128])
const clicks = ref(0)
const picks = computed(() => {
  const { ready, goals, problems, uses } = props.answers
  return [...ready, ...goals, ...problems, ...uses]
})
watch(picks, (now, before) => {
  const added = now.find((id) => !before.includes(id))
  if (!added) return
  spot.value = SPOTS[added] ?? [150, 150]
  clicks.value++
})
watch(
  () => props.answers.need,
  () => (spot.value = [70, 100]),
)

const strokes = ref(0)
/** Une touche différente s'allume à chaque caractère. */
const key = computed(() => KEYS[(strokes.value * 17) % KEYS.length])
watch(
  () => ['site', 'idea', 'firstName', 'brand', 'reach', 'note'].map((k) => props.answers[k]).join(),
  () => strokes.value++,
)

/* ---------- Arrivée : l'écran s'ouvre quand la section apparaît ---------- */

let observer
onMounted(() => {
  if (prefersReducedMotion()) return
  waiting.value = true
  observer = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      if (!isIntersecting) return
      waiting.value = false
      observer.disconnect()
    },
    { threshold: 0.4 },
  )
  observer.observe(scene.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="scene"
    v-pause-offscreen
    class="scene"
    :class="{ 'is-waiting': waiting, 'is-old': isOld, 'is-sent': isSent }"
    :style="{ '--main': colors[0], '--soft': colors[1], '--sky': colors[2] }"
    aria-hidden="true"
  >
    <svg viewBox="0 0 460 262">
      <defs>
        <linearGradient id="cl-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#d9d8d5" />
          <stop offset=".12" stop-color="#fbfbfa" />
          <stop offset=".6" stop-color="#f3f3f1" />
          <stop offset="1" stop-color="#d4d3d0" />
        </linearGradient>
        <linearGradient id="cl-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".5" />
          <stop offset=".5" stop-color="#000" stop-opacity="0" />
          <stop offset="1" stop-color="#2b2a22" stop-opacity=".34" />
        </linearGradient>
        <radialGradient id="cl-ground">
          <stop offset="0" stop-color="#1e2b21" stop-opacity=".34" />
          <stop offset="1" stop-color="#1e2b21" stop-opacity="0" />
        </radialGradient>
        <clipPath id="cl-screen"><rect width="320" height="200" rx="4" /></clipPath>
        <clipPath id="cl-photo"><rect width="136" height="68" rx="6" /></clipPath>
      </defs>

      <!-- Clavier et socle -->
      <ellipse class="ground" cx="230" cy="262" rx="226" ry="13" fill="url(#cl-ground)" />
      <path d="M62 220h336l46 26H16z" fill="#eeedeb" />
      <path d="M80 221.500h300l27 16.500H53z" fill="#3a3d38" />
      <rect
        v-for="(k, i) in KEYS"
        :key="i"
        :x="k.x"
        :y="k.y"
        :width="k.w"
        height="3.2"
        rx="1"
        fill="#555a53"
      />
      <rect
        v-if="strokes"
        :key="strokes"
        class="pressed"
        :x="key.x - 1"
        :y="key.y - 0.6"
        :width="key.w + 2"
        height="4.6"
        rx="1.4"
      />
      <path d="M186 240h88l4 4.500h-96z" fill="#dcdbd8" />
      <path d="M16 246h428v4a11 11 0 0 1-11 11H27a11 11 0 0 1-11-11z" fill="url(#cl-metal)" />
      <path d="M16 246h428v4a11 11 0 0 1-11 11H27a11 11 0 0 1-11-11z" fill="url(#cl-shade)" />
      <path d="M194 246h72a6 6 0 0 1-6 5h-60a6 6 0 0 1-6-5z" fill="#b5b4b0" />

      <g class="lid">
        <rect x="60" y="2" width="340" height="219" rx="11" fill="#dddcd9" />
        <rect x="62" y="4" width="336" height="216" rx="9.5" fill="#121412" />
        <g transform="translate(70 12)" clip-path="url(#cl-screen)">
          <rect width="320" height="200" fill="#fff" />

          <!-- Page de site -->
          <g v-if="need !== 'app'">
            <g class="appear" :class="{ 'is-on': !hasLogo }">
              <circle class="ghost" cx="22" cy="28" r="6" />
            </g>
            <g class="appear" :class="{ 'is-on': hasLogo }">
              <rect class="main" x="15" y="21" width="14" height="14" rx="4.5" />
              <path d="M19 31l3-6 3 6z" fill="#fff" />
            </g>
            <text v-if="brand" x="34" y="31.5" font-size="10" font-weight="800">{{ brand }}</text>
            <rect v-else class="bar" x="34" y="25.5" width="42" height="5" rx="2.5" />
            <rect
              v-for="x in [172, 196, 220]"
              :key="x"
              :x="x"
              y="26"
              width="17"
              height="4"
              rx="2"
              fill="#c4c9c0"
            />
            <g class="appear" :class="{ 'is-on': hasCart }">
              <path d="M249 23.500h3l2.500 7h7l2-5h-10" class="line" />
              <circle cx="256" cy="33" r="1.2" />
              <circle cx="260.5" cy="33" r="1.2" />
            </g>
            <g class="appear" :class="{ 'is-on': hasCart && inCart }">
              <circle class="main" cx="265" cy="23" r="4.6" />
              <text x="265" y="25.4" class="tiny" fill="#fff">2</text>
            </g>
            <rect :class="page ? 'main' : 'ghost'" x="276" y="22" width="32" height="12" rx="6" />

            <!-- Textes de l'accueil -->
            <g :class="hasTexts ? 'written' : 'unwritten'">
              <text v-if="heroTitle && need === 'other'" x="18" y="58" class="headline">
                {{ heroTitle }}
              </text>
              <rect v-else class="bar grow" x="18" y="50" width="116" height="9" rx="4.5" />
              <rect class="bar grow" x="18" y="65" width="84" height="9" rx="4.5" />
              <rect class="bar is-light grow" x="18" y="82" width="104" height="4" rx="2" />
            </g>
            <rect :class="page ? 'main' : 'ghost'" x="18" y="95" width="48" height="14" rx="7" />
            <rect v-if="page" x="29" y="100.5" width="26" height="3" rx="1.5" fill="#fff" />

            <!-- Photo : cadre vide, photo, ou image cassée à réparer -->
            <g transform="translate(168 45)">
              <rect class="ghost" width="136" height="68" rx="6" />
              <path d="M56 42l9-11 7 8 4-5 6 8z" fill="#c9ccc3" />
              <g class="appear is-wide" :class="{ 'is-on': hasPhoto && !isBroken }">
                <g clip-path="url(#cl-photo)">
                  <rect class="sky" width="136" height="68" />
                  <circle class="sun" cx="40" cy="24" r="10" fill="#fff" />
                  <path class="main" d="M-4 58Q30 28 66 50T140 38V72H-4Z" opacity=".55" />
                  <path class="main" d="M-4 64Q44 46 84 60T140 54V72H-4Z" />
                </g>
              </g>
              <g class="appear is-wide" :class="{ 'is-on': isBroken }">
                <rect width="136" height="68" rx="6" fill="#f2efe6" />
                <path d="M50 20h36v28H50zM50 40l12-10 8 6 M74 26l-6 9 8 4-5 9" class="crack" />
              </g>
            </g>

            <!-- Trois cartes : produits ou services -->
            <g v-for="i in 3" :key="`${need}${i}`" :transform="`translate(${i * 100 - 84} 124)`">
              <rect class="ghost" width="88" height="50" rx="6" />
              <g v-if="page" class="pop" :style="{ animationDelay: `${i * 90}ms` }">
                <rect width="88" height="50" rx="6" fill="#fff" />
                <rect class="soft" width="88" height="50" rx="6" />
                <template v-if="page.cards[i - 1] === 'p'">
                  <rect class="sky" x="4" y="4" width="80" height="27" rx="4" />
                  <circle v-if="i === 1" class="main" cx="44" cy="17.5" r="8.5" />
                  <rect
                    v-else-if="i === 2"
                    class="main"
                    x="37"
                    y="8.5"
                    width="14"
                    height="18"
                    rx="3"
                  />
                  <path v-else class="main" d="M44 8l10.500 18h-21z" />
                  <rect class="ink" x="7" y="38" :width="[34, 26, 38][i - 1]" height="4" rx="2" />
                  <rect class="main buy" x="63" y="35.5" width="18" height="9" rx="4.5" />
                </template>
                <template v-else>
                  <circle class="main" cx="15" cy="14" r="7" />
                  <path d="M12 14l2.300 2.300 4-4.300" class="tick" />
                  <rect class="ink" x="8" y="28" :width="[44, 56, 38][i - 1]" height="4" rx="2" />
                  <rect x="8" y="37" width="66" height="3" rx="1.5" fill="#a9b1a7" />
                </template>
              </g>
            </g>
            <rect :class="page ? 'main' : 'ghost'" y="185" width="320" height="15" />
          </g>

          <!-- Application interne : chaque usage remplit son bloc -->
          <g v-else class="pop">
            <rect class="main" y="15" width="50" height="185" />
            <rect x="9" y="24" width="14" height="14" rx="4.5" fill="#fff" />
            <rect
              v-for="i in 5"
              :key="i"
              x="9"
              :y="34 + i * 16"
              :width="[30, 24, 32, 26, 22][i - 1]"
              height="4"
              rx="2"
              fill="#fff"
              :opacity="i === 1 ? 1 : 0.5"
            />
            <text v-if="brand || heroTitle" x="62" y="33" font-size="10.5" font-weight="800">
              {{ brand || heroTitle }}
            </text>
            <rect v-else class="bar" x="62" y="26" width="70" height="6" rx="3" />
            <rect
              v-for="[x, y, w] in [
                [60, 44, 80],
                [146, 44, 80],
                [232, 44, 80],
                [60, 120, 80],
                [146, 120, 166],
              ]"
              :key="`${x}${y}`"
              class="ghost"
              :x="x"
              :y="y"
              :width="w"
              height="70"
              rx="6"
            />
            <g class="appear is-wide" :class="{ 'is-on': isComplete || has('uses', 'clients') }">
              <rect class="soft" x="60" y="44" width="80" height="70" rx="6" />
              <g v-for="i in 3" :key="i">
                <circle class="main" cx="72" :cy="38 + i * 20" r="6" />
                <rect
                  class="ink"
                  x="83"
                  :y="34 + i * 20"
                  :width="[44, 34, 40][i - 1]"
                  height="4"
                  rx="2"
                />
                <rect x="83" :y="41 + i * 20" width="26" height="2.5" rx="1.2" fill="#a9b1a7" />
              </g>
            </g>
            <g class="appear is-wide" :class="{ 'is-on': isComplete || has('uses', 'orders') }">
              <rect class="soft" x="146" y="44" width="80" height="70" rx="6" />
              <rect
                v-for="(h, i) in [18, 30, 24, 42, 36]"
                :key="i"
                class="grow is-up"
                :class="i === 3 ? 'main' : 'sky'"
                :x="153 + i * 14"
                :y="107 - h"
                width="10"
                :height="h"
                rx="2"
                :style="{ transitionDelay: `${i * 60}ms` }"
              />
            </g>
            <g class="appear is-wide" :class="{ 'is-on': isComplete || has('uses', 'planning') }">
              <rect class="soft" x="232" y="44" width="80" height="70" rx="6" />
              <rect
                v-for="i in 20"
                :key="i"
                :class="[3, 9, 10, 16].includes(i) ? 'main' : 'sky'"
                :x="239 + ((i - 1) % 5) * 13.5"
                :y="51 + Math.floor((i - 1) / 5) * 14.5"
                width="11"
                height="12"
                rx="2.5"
              />
            </g>
            <g class="appear is-wide" :class="{ 'is-on': isComplete || has('uses', 'invoices') }">
              <rect class="soft" x="60" y="120" width="80" height="70" rx="6" />
              <rect x="77" y="127" width="46" height="56" rx="4" fill="#fff" />
              <rect
                v-for="(w, i) in [22, 32, 28]"
                :key="i"
                class="ink"
                x="84"
                :y="135 + i * 8"
                :width="w"
                height="3"
                rx="1.5"
              />
              <circle class="main" cx="113" cy="172" r="7" />
              <path d="M110 172l2.300 2.300 4-4.300" class="tick" />
            </g>
            <g class="appear is-wide" :class="{ 'is-on': isComplete || has('uses', 'team') }">
              <rect class="soft" x="146" y="120" width="166" height="70" rx="6" />
              <g v-for="i in 4" :key="i" :transform="`translate(${132 + i * 39} 151)`">
                <circle :class="i % 2 ? 'main' : 'sky'" r="14" />
                <circle cy="-4" r="4.5" fill="#fff" />
                <path d="M-8 8.500a8 7.500 0 0 1 16 0z" fill="#fff" />
                <rect class="ink" x="-11" y="21" width="22" height="3.5" rx="1.7" />
              </g>
            </g>
          </g>

          <!-- L'idée s'écrit en grand, comme sur une page blanche -->
          <g class="appear is-wide" :class="{ 'is-on': question === 'idea' && !preview }">
            <rect y="15" width="320" height="185" fill="#fff" />
            <text x="24" y="58" class="idea" :class="{ 'is-empty': !answers.idea.trim() }">
              <tspan v-for="(line, i) in ideaLines" :key="i" x="24" :dy="i ? 24 : 0">
                {{ line || t('contact.screen.idea') }}
                <tspan v-if="i === ideaLines.length - 1" class="caret">|</tspan>
              </tspan>
            </text>
          </g>

          <!-- Fenêtre du navigateur : l'adresse s'écrit, la barre avance avec les questions -->
          <rect width="320" height="15" fill="#ecebe7" />
          <circle v-for="x in [9, 17, 25]" :key="x" :cx="x" cy="7.5" r="2.3" fill="#c9c8c3" />
          <rect class="address" x="70" y="2.5" width="180" height="10" rx="5" fill="#fff" />
          <text v-if="address" x="160" y="9.900" class="url">{{ address }}</text>
          <path
            class="star appear"
            :class="{ 'is-on': answers.timing === 'curious' }"
            d="M262 2.800l1.500 3.200 3.500.4-2.600 2.400.7 3.500-3.100-1.700-3.100 1.700.7-3.500-2.600-2.400 3.500-.4z"
          />
          <rect
            class="loading"
            :class="{ 'is-sending': status === 'sending' }"
            y="15"
            width="320"
            height="2"
            :style="{ transform: `scaleX(${step / 5})` }"
          />

          <!-- Le curseur va là où ça change -->
          <g
            class="cursor"
            :class="{ 'is-off': question === 'idea' || status !== 'idle' }"
            :style="{ transform: `translate(${spot[0]}px, ${spot[1]}px)` }"
          >
            <circle v-if="clicks" :key="clicks" class="click" r="12" />
            <path d="M0 0v13l3.400-3 2.300 5 2.400-1.100-2.300-4.900h4.600z" />
          </g>

          <!-- Demande envoyée -->
          <g v-if="isSent" class="done">
            <circle class="flood" cx="160" cy="100" r="190" />
            <g class="stamp">
              <circle cx="160" cy="84" r="30" fill="#fff" />
              <path d="M146.500 85l9.500 9.500 18-20" pathLength="1" />
              <text x="160" y="142">{{ t('contact.screen.received') }}</text>
            </g>
          </g>
        </g>

        <!-- Vignettes qui sortent de l'écran : une par priorité -->
        <TransitionGroup name="sticker">
          <g v-for="s in stickers" :key="s.id" class="sticker">
            <g :transform="`translate(${s.x} ${s.y})`">
              <rect class="shadow" y="4" width="64" height="46" rx="12" />
              <rect class="paper" width="64" height="46" rx="12" />
              <g v-if="s.icon === 'cart'" transform="translate(16 11) scale(1.1)">
                <path d="M0 2h5l4 12h13l3-9H7" class="line" />
                <circle cx="11" cy="19" r="2" />
                <circle cx="20" cy="19" r="2" />
              </g>
              <g v-else-if="s.icon === 'colors'">
                <circle
                  v-for="(c, i) in [CLAY, GREEN, BLUE]"
                  :key="i"
                  :cx="19 + i * 13"
                  cy="23"
                  r="9"
                  :fill="c[0]"
                  stroke="#fff"
                  stroke-width="2"
                />
              </g>
              <g v-else-if="s.icon === 'search'">
                <circle cx="15" cy="13" r="4" class="line" />
                <path d="M18 16l3 3" class="line" />
                <rect class="main" x="10" y="23" width="44" height="6" rx="3" />
                <rect x="10" y="33" width="34" height="4" rx="2" fill="#c4c9c0" />
              </g>
              <g v-else-if="s.icon === 'mail'">
                <rect class="main" x="17" y="13" width="30" height="21" rx="4" />
                <path d="M19 16l13 9 13-9" class="tick" />
                <circle cx="47" cy="13" r="5.5" fill="#d9482b" stroke="#fff" stroke-width="2" />
              </g>
              <g v-else-if="s.icon === 'toggles'">
                <template v-for="i in 2" :key="i">
                  <rect x="12" :y="i * 15 - 3" width="16" height="4" rx="2" fill="#c4c9c0" />
                  <rect class="main" x="33" :y="i * 15 - 6" width="20" height="10" rx="5" />
                  <circle cx="48" :cy="i * 15 - 1" r="3.6" fill="#fff" />
                </template>
              </g>
              <g v-else-if="s.icon === 'chart'">
                <path class="main-line" d="M12 34l12-9 9 5 18-17M42 12h10v10" />
              </g>
              <g v-else-if="s.icon === 'gauge'">
                <path d="M16 33a16 16 0 0 1 32 0" class="track" />
                <path d="M16 33a16 16 0 0 1 32 0" class="main-line" pathLength="1" />
                <path d="M32 33l9-9" class="line needle" />
              </g>
              <g v-else>
                <circle class="main" cx="32" cy="23" r="13" />
                <path d="M26 23.500l4.500 4.500 8-9" class="tick is-big" />
              </g>
            </g>
          </g>
        </TransitionGroup>

        <!-- Le délai : un petit calendrier -->
        <Transition name="sticker">
          <g v-if="step >= 3 && days && !isSent" class="sticker">
            <g transform="translate(382 22)">
              <rect class="shadow" y="4" width="80" height="72" rx="12" />
              <rect class="paper" width="80" height="72" rx="12" />
              <rect class="main" x="10" y="10" width="34" height="6" rx="3" />
              <rect
                v-for="i in 12"
                :key="i"
                class="day"
                :class="{ 'is-on': i <= days }"
                :x="10 + ((i - 1) % 4) * 15.5"
                :y="23 + Math.floor((i - 1) / 4) * 14"
                width="13"
                height="11.500"
                rx="3"
                :style="{ transitionDelay: `${i * 45}ms` }"
              />
            </g>
          </g>
        </Transition>

        <!-- Le visiteur : son prénom et où lui répondre -->
        <Transition name="sticker">
          <g
            v-if="question === 'who' && (visitor.name || visitor.reach) && !isSent"
            class="sticker"
          >
            <g transform="translate(4 142)">
              <rect class="shadow" y="4" width="152" height="52" rx="14" />
              <rect class="paper" width="152" height="52" rx="14" />
              <circle class="main" cx="27" cy="26" r="16" />
              <text x="27" y="31" class="initial">{{ [...visitor.name][0]?.toUpperCase() }}</text>
              <text x="51" y="23" font-size="12" font-weight="800">
                {{ visitor.name ? t('contact.screen.hello', { name: visitor.name }) : '' }}
              </text>
              <text v-if="visitor.reach" x="51" y="38" class="reach">{{ visitor.reach }}</text>
              <rect v-else x="51" y="32" width="64" height="4" rx="2" fill="#dadcd4" />
            </g>
          </g>
        </Transition>
      </g>

      <!-- L'avion en papier emporte la demande -->
      <g v-if="isSent" class="plane">
        <path d="M0 14L46 0 30 38 20 25z" fill="#fff" />
        <path d="M46 0L20 25l1 13 7-9z" fill="#c9d6c4" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.scene {
  pointer-events: none;
}

svg {
  display: block;
  width: 100%;
  overflow: visible;
}

text {
  fill: #1e2b21;
}

.ink,
.cursor path {
  fill: #1e2b21;
}

.main {
  fill: var(--main);
}

.soft {
  fill: var(--soft);
}

.sky {
  fill: var(--sky);
}

.main,
.soft,
.sky,
.bar {
  transition: fill 0.6s;
}

.ghost {
  fill: #ecece7;
}

.line,
.main-line,
.track,
.tick,
.crack {
  fill: none;
  stroke: #1e2b21;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.main-line,
.track {
  stroke: var(--main);
  stroke-width: 4;
}

.track {
  stroke: #e2e4dc;
}

.tick {
  stroke: #fff;
}

.tick.is-big {
  stroke-width: 3.4;
}

.crack {
  stroke: #a39e8c;
}

/* Sur mobile, il est posé sur le formulaire : pas d'ombre au sol. */
@media (max-width: 899px) {
  .ground {
    display: none;
  }
}

/* ---------- Contenu de la page ---------- */
.tiny {
  fill: #fff;
  font-size: 7px;
  font-weight: 800;
  text-anchor: middle;
}

.headline {
  font-size: 11.5px;
  font-weight: 800;
}

.is-old text {
  font-family: Georgia, serif;
}

.bar {
  fill: #1e2b21;
}

.bar.is-light {
  fill: #a9b1a7;
}

.unwritten .bar {
  fill: #e2e3dd;
}

/* Les textes s'écrivent de gauche à droite. */
.grow {
  transform-box: fill-box;
  transform-origin: 0 50%;
}

.written .grow {
  animation: write 0.7s var(--ease-out) backwards;
}

.written .grow:nth-child(2) {
  animation-delay: 0.15s;
}

.written .grow:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes write {
  from {
    transform: scaleX(0);
  }
}

.is-up {
  transform: scaleY(0);
  transform-origin: 50% 100%;
  transition: transform 0.6s var(--ease-spring);
}

.is-on > .is-up {
  transform: none;
}

.appear {
  opacity: 0;
  transform: scale(0.3);
  transform-box: fill-box;
  transform-origin: 50% 50%;
  transition:
    opacity 0.25s,
    transform 0.5s var(--ease-spring);
}

.appear.is-wide {
  transform: scale(0.88);
}

.appear.is-on {
  opacity: 1;
  transform: none;
}

.pop {
  transform-box: fill-box;
  transform-origin: 50% 50%;
  animation: pop 0.5s var(--ease-spring) backwards;
}

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.86);
  }
}

.sun {
  animation: sun 7s ease-in-out infinite alternate;
}

@keyframes sun {
  to {
    transform: translate(56px, -4px);
  }
}

.idea {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.idea.is-empty {
  fill: #b3b8ae;
}

.caret {
  fill: var(--main);
  font-weight: 400;
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

/* ---------- Navigateur ---------- */
.url {
  font-size: 7px;
  font-weight: 600;
  text-anchor: middle;
}

.is-old .url {
  font-family: inherit;
}

.star {
  fill: #dc9a1f;
}

.loading {
  fill: var(--color-green);
  transform-origin: 0 0;
  transition: transform 0.7s var(--ease-out);
}

.loading.is-sending {
  animation: sending 0.9s ease-in-out infinite alternate;
}

@keyframes sending {
  from {
    opacity: 0.35;
  }
}

.cursor {
  transition:
    transform 0.6s cubic-bezier(0.5, 0, 0.2, 1),
    opacity 0.3s;
}

.cursor.is-off {
  opacity: 0;
}

.cursor path {
  stroke: #fff;
  stroke-width: 1.2;
  stroke-linejoin: round;
}

.click {
  fill: var(--main);
  opacity: 0;
  animation: click 0.5s ease-out 0.5s;
}

@keyframes click {
  from {
    opacity: 0.5;
    transform: scale(0.2);
  }
}

.pressed {
  fill: #d8f0c9;
  opacity: 0;
  animation: press 0.45s ease-out;
}

@keyframes press {
  from {
    opacity: 1;
  }
}

/* ---------- Vignettes ---------- */
.sticker {
  transform-box: fill-box;
  transform-origin: 50% 50%;
}

.shadow {
  fill: #1e2b21;
  opacity: 0.12;
}

.paper {
  fill: #fff;
  stroke: #e4e4dc;
}

.sticker-enter-active,
.sticker-leave-active {
  transition:
    opacity 0.25s,
    transform 0.5s var(--ease-spring);
}

.sticker-enter-from,
.sticker-leave-to {
  opacity: 0;
  transform: scale(0.4) rotate(-8deg);
}

.day {
  fill: #e6e8e0;
  transition: fill 0.3s;
}

.day.is-on {
  fill: var(--main);
}

.initial {
  fill: #fff;
  font-size: 15px;
  font-weight: 800;
  text-anchor: middle;
}

.reach {
  fill: #58645b;
  font-size: 9px;
  font-weight: 600;
}

/* ---------- Envoi ---------- */
.flood {
  fill: var(--color-green);
  transform-origin: 160px 100px;
  animation: flood 0.7s cubic-bezier(0.4, 0, 0.2, 1) backwards;
}

@keyframes flood {
  from {
    transform: scale(0);
  }
}

.stamp {
  transform-origin: 160px 90px;
  animation: pop-in 0.6s var(--ease-spring) 0.75s backwards;
}

@keyframes pop-in {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
}

.stamp path {
  fill: none;
  stroke: var(--color-green);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  animation: check 0.4s ease-out 1.1s backwards;
}

@keyframes check {
  from {
    stroke-dashoffset: 1;
  }
}

.stamp text {
  fill: #fff;
  font-size: 18px;
  font-weight: 800;
  text-anchor: middle;
}

.plane {
  opacity: 0;
  animation: fly 1.5s cubic-bezier(0.5, 0, 0.7, 0.6);
}

@keyframes fly {
  0% {
    opacity: 0;
    transform: translate(205px, 130px) scale(0.3);
  }
  20% {
    opacity: 1;
    transform: translate(190px, 96px) scale(1.3);
  }
  45% {
    opacity: 1;
    transform: translate(170px, 110px) scale(1.4) rotate(8deg);
  }
  90% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(440px, -90px) scale(0.6) rotate(-14deg);
  }
}

/* ---------- Ouverture ---------- */
.lid {
  transform-origin: 230px 221px;
  transition: transform 1.1s cubic-bezier(0.2, 0.75, 0.25, 1) 0.2s;
}

.is-waiting .lid {
  transform: scaleY(0);
  transition: none;
}
</style>
