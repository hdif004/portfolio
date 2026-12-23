<script setup>
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'
import { useI18n } from 'vue-i18n'
import ProfileJson from './ProfileJson.vue'
import OsIcon from './OsIcon.vue'
import LogoSymbol from './LogoSymbol.vue'
import PhoneWallpaper from './phone/PhoneWallpaper.vue'
import BatteryIcon from './BatteryIcon.vue'
import { useBattery } from '../composables/useBattery.js'
import { prefersReducedMotion } from '../motion.js'
import { navigateTo } from '../navigation.js'

/** Applis chargées seulement quand on les ouvre. */
const PhoneMessages = defineAsyncComponent(() => import('./phone/PhoneMessages.vue'))
const PhonePhotos = defineAsyncComponent(() => import('./phone/PhonePhotos.vue'))

/**
 * Hero mobile : un téléphone à explorer. Surprises : le ciel passe du jour à la nuit quand on le
 * touche, l'îlot s'ouvre, un appui long fait trembler les icônes et les boutons de côté marchent.
 * `off` : écran éteint (scroll ou navigation).
 */
const props = defineProps({
  off: { type: Boolean, default: false },
})

const { t, locale } = useI18n()
const { level: batteryLevel, charging: batteryCharging } = useBattery()

const GITHUB_URL = 'https://github.com/hdif004'
const LINKEDIN_URL = 'https://www.linkedin.com/in/hudayfa-koujdal-930068258/'
const MAIL_URL = 'mailto:hudayfa.k.pro@gmail.com'
const cvUrl = `${import.meta.env.BASE_URL}CV.pdf`

/* ---------- Horloge (posée côté client pour garder l'hydratation identique) ---------- */

const now = ref(null)
let clockTimer

const clockTime = computed(() =>
  now.value ? now.value.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' }) : '',
)
const clockDate = computed(() =>
  now.value
    ? now.value.toLocaleDateString(locale.value, { weekday: 'long', day: 'numeric', month: 'long' })
    : '',
)

/** Date affichée en haut de la note, comme dans l'appli Notes (« 17 septembre 2026 à 16:52 »). */
const noteDate = computed(() =>
  now.value
    ? now.value.toLocaleString(locale.value, { dateStyle: 'long', timeStyle: 'short' })
    : '',
)

/* ---------- Séquence d'ouverture et applis ---------- */

const intro = ref(true)
let introTimer
const endIntro = () => (intro.value = false)

const APPS = [
  { id: 'json', label: 'hudayfa.json' },
  { id: 'cv', label: 'CV.pdf' },
  { id: 'github', label: 'GitHub', href: GITHUB_URL, external: true },
  { id: 'linkedin', label: 'LinkedIn', href: LINKEDIN_URL, external: true },
]
const DOCK = [
  { id: 'mail', name: 'mail', href: MAIL_URL },
  { id: 'messages', name: 'contact' },
  { id: 'projects', name: 'projects', section: 'projects' },
]
const TITLES = { json: 'hudayfa.json', cv: 'CV.pdf' }
/** Photos du widget : les sites des clients, l'un après l'autre. */
const WIDGET_PHOTOS = ['isaac-alpine', 'santibe', 'amadal']
const photoUrl = (name) => `${import.meta.env.BASE_URL}previews/${name}-mobile.webp`

const screen = ref(null)
/** Appli ouverte en plein écran, ou null (écran d'accueil). */
const app = ref(null)
/** L'appli grandit depuis l'icône touchée. */
const origin = reactive({ x: 50, y: 50 })

const openApp = (id, event) => {
  endIntro()
  closeExtras()
  const from = event?.currentTarget?.getBoundingClientRect()
  const area = screen.value.getBoundingClientRect()
  if (from) {
    origin.x = ((from.left + from.width / 2 - area.left) / area.width) * 100
    origin.y = ((from.top + from.height / 2 - area.top) / area.height) * 100
  }
  app.value = id
}

const launch = (item, event) => {
  if (item.section) openSection(item.section)
  else if (item.href) endIntro()
  else openApp(item.id, event)
}

/* ---------- Surprises ---------- */

const night = ref(false)
const island = ref(false)
const jiggling = ref(false)
/** Icône « supprimée » : elle tombe, puis revient. */
const falling = ref(null)
const volume = ref(5)
const volumeShown = ref(false)
/** Écran éteint avec le bouton de côté. */
const asleep = ref(false)
const isOff = computed(() => props.off || asleep.value)

let islandTimer
let volumeTimer
let pressTimer
let pressAt = null
/** L'appui long se termine par un clic, qui ne doit rien ouvrir. */
let ignoreClick = false

const closeExtras = () => {
  island.value = false
  jiggling.value = false
}

const toggleIsland = () => {
  endIntro()
  island.value = !island.value
  clearTimeout(islandTimer)
  if (island.value) islandTimer = setTimeout(() => (island.value = false), 5000)
}

const turnVolume = (step) => {
  volume.value = Math.max(0, Math.min(8, volume.value + step))
  volumeShown.value = true
  clearTimeout(volumeTimer)
  volumeTimer = setTimeout(() => (volumeShown.value = false), 1400)
}

const onPress = (event) => {
  ignoreClick = false
  pressAt = { x: event.clientX, y: event.clientY }
  clearTimeout(pressTimer)
  if (jiggling.value) return
  pressTimer = setTimeout(() => {
    endIntro()
    ignoreClick = true
    jiggling.value = true
  }, 480)
}
const onPressMove = (event) => {
  if (pressAt && Math.hypot(event.clientX - pressAt.x, event.clientY - pressAt.y) > 8) cancelPress()
}
const cancelPress = () => {
  clearTimeout(pressTimer)
  pressAt = null
}

/** Pendant que les icônes tremblent, toucher une icône la fait tomber, toucher ailleurs arrête tout. */
const onHomeClick = (event) => {
  if (!ignoreClick && !jiggling.value) return
  event.preventDefault()
  event.stopPropagation()
  if (ignoreClick) return (ignoreClick = false)
  const icon = event.target.closest('[data-app]')
  if (icon) falling.value = icon.dataset.app
  else jiggling.value = false
}

/**
 * Bulle « Touchez ici pour revenir à l'accueil » au-dessus de la barre d'accueil. Sur un vrai
 * téléphone on glisserait vers le haut, mais ici ce geste fait défiler la page : on montre où
 * toucher, jusqu'à ce que le visiteur l'ait fait une fois.
 */
const homeHintDone = ref(false)
const showHomeHint = computed(
  () => !isOff.value && ['json', 'cv'].includes(app.value) && !homeHintDone.value,
)

const goHome = () => {
  endIntro()
  closeExtras()
  if (app.value) homeHintDone.value = true
  app.value = null
}

const openSection = (id) => {
  endIntro()
  navigateTo(id)
}

/**
 * Écran de verrouillage : visible pendant l'intro (animation CSS), puis à chaque rallumage du
 * téléphone, le temps d'un « déverrouillage » automatique.
 */
const locked = ref(false)
let unlockTimer

watch(isOff, (off) => {
  clearTimeout(unlockTimer)
  if (off) {
    endIntro()
    closeExtras()
    locked.value = true
  } else {
    unlockTimer = setTimeout(() => (locked.value = false), 800)
  }
})

onMounted(() => {
  now.value = new Date()
  const hour = now.value.getHours()
  night.value = hour >= 20 || hour < 7
  clockTimer = setInterval(() => (now.value = new Date()), 15000)

  if (prefersReducedMotion()) endIntro()
  else introTimer = setTimeout(endIntro, 1300)
})

onBeforeUnmount(() => {
  clearInterval(clockTimer)
  clearTimeout(introTimer)
  for (const timer of [unlockTimer, islandTimer, volumeTimer, pressTimer]) {
    clearTimeout(timer)
  }
})
</script>

<template>
  <div class="phone-scene" :class="{ intro, 'is-off': isOff, 'is-locked': locked }">
    <div class="phone">
      <!-- Boutons latéraux -->
      <span aria-hidden="true" class="side-btn side-btn-action"></span>
      <button
        type="button"
        tabindex="-1"
        aria-hidden="true"
        class="side-btn side-btn-vol-up"
        @click="turnVolume(1)"
      ></button>
      <button
        type="button"
        tabindex="-1"
        aria-hidden="true"
        class="side-btn side-btn-vol-down"
        @click="turnVolume(-1)"
      ></button>
      <button
        type="button"
        class="side-btn side-btn-power"
        :aria-label="t('hero.phone.power')"
        @click="asleep = !asleep"
      ></button>

      <div ref="screen" class="screen os-theme" role="region" :aria-label="t('hero.os.desktop')">
        <PhoneWallpaper :night="night" />

        <!-- Barre d'état -->
        <div
          aria-hidden="true"
          class="status-bar absolute inset-x-0 top-0 z-30 items-center"
          :class="{ 'is-dark': app === 'messages' }"
        >
          <span class="status-time">{{ clockTime }}</span>
          <span class="island"></span>
          <span class="status-icons flex items-center gap-[1cqw]">
            <svg viewBox="0 0 18 12" class="status-icon">
              <rect x="0" y="8" width="3" height="4" rx="0.8" />
              <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
              <rect x="10" y="3" width="3" height="9" rx="0.8" />
              <rect x="15" y="0" width="3" height="12" rx="0.8" />
            </svg>
            <svg viewBox="0 0 16 12" class="status-icon">
              <path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0z" />
              <path d="M3.6 7a6.2 6.2 0 0 1 8.8 0l-1.3 1.3a4.4 4.4 0 0 0-6.2 0z" />
              <path d="M1.2 4.6a9.6 9.6 0 0 1 13.6 0l-1.3 1.3a7.8 7.8 0 0 0-11 0z" />
            </svg>
            <BatteryIcon
              class="status-icon status-battery"
              :level="batteryLevel"
              :charging="batteryCharging"
            />
          </span>
        </div>

        <!-- L'îlot s'ouvre quand on le touche -->
        <button
          type="button"
          class="island-touch"
          :aria-label="t('hero.phone.island')"
          :aria-expanded="island"
          aria-controls="phone-island"
          @click="toggleIsland"
        ></button>
        <div id="phone-island" class="island-panel" :class="{ 'is-open': island }" :inert="!island">
          <span class="live" aria-hidden="true"></span>
          <p>{{ t('hero.status') }}</p>
          <button type="button" :aria-label="t('hero.contactMe')" @click="openSection('contact')">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>

        <!-- Volume -->
        <div aria-hidden="true" class="volume" :class="{ 'is-shown': volumeShown }">
          <span :style="{ transform: `scaleY(${volume / 8})` }"></span>
        </div>

        <!-- Écran d'accueil -->
        <div
          class="home"
          :class="{ 'is-jiggling': jiggling, 'is-behind': app }"
          :inert="Boolean(app)"
          @pointerdown="onPress"
          @pointermove="onPressMove"
          @pointerup="cancelPress"
          @pointercancel="cancelPress"
          @contextmenu.prevent
          @click.capture="onHomeClick"
        >
          <button type="button" class="widget profile" @click="openApp('json', $event)">
            <span class="badge"><LogoSymbol /></span>
            <span class="who">
              <strong>{{ t('hero.name') }}</strong>
              <span>{{ t('hero.title') }}</span>
            </span>
          </button>

          <div class="row">
            <button
              type="button"
              class="widget photo"
              :aria-label="t('hero.os.projects')"
              @click="openApp('photos', $event)"
            >
              <template v-if="!intro">
                <img
                  v-for="(name, i) in WIDGET_PHOTOS"
                  :key="name"
                  :src="photoUrl(name)"
                  :style="{ '--i': i }"
                  alt=""
                  loading="lazy"
                />
              </template>
              <span>{{ t('hero.os.projects') }}</span>
            </button>

            <ul class="app-grid">
              <li v-for="item in APPS" :key="item.id">
                <component
                  :is="item.href ? 'a' : 'button'"
                  :type="item.href ? undefined : 'button'"
                  :href="item.href"
                  :target="item.external ? '_blank' : undefined"
                  :rel="item.external ? 'noopener noreferrer' : undefined"
                  :data-app="item.id"
                  class="app-icon"
                  :class="{ 'is-falling': falling === item.id }"
                  draggable="false"
                  @click="launch(item, $event)"
                  @animationend="$event.animationName.startsWith('fall') && (falling = null)"
                >
                  <OsIcon class="app-tile" :name="item.id" />
                  <span class="app-label">{{ item.label }}</span>
                </component>
              </li>
            </ul>
          </div>

          <!-- Tout le ciel libre : jour ou nuit -->
          <button
            type="button"
            class="sky-touch"
            :aria-label="t('hero.phone.sky')"
            :aria-pressed="night"
            @click="night = !night"
          ></button>

          <div class="dock">
            <component
              :is="item.href ? 'a' : 'button'"
              v-for="item in DOCK"
              :key="item.id"
              :type="item.href ? undefined : 'button'"
              :href="item.href"
              :data-app="item.id"
              class="app-icon"
              :class="{ 'is-falling': falling === item.id }"
              :aria-label="t(`hero.os.${item.name}`)"
              draggable="false"
              @click="launch(item, $event)"
              @animationend="$event.animationName.startsWith('fall') && (falling = null)"
            >
              <OsIcon class="app-tile" :name="item.name" />
            </component>
          </div>
        </div>

        <!-- Écran de verrouillage -->
        <div aria-hidden="true" class="lock-screen absolute inset-0 flex flex-col items-center">
          <PhoneWallpaper :night="night" />
          <svg viewBox="0 0 24 24" class="lock-icon relative">
            <rect x="5" y="10.5" width="14" height="10.5" rx="2.5" fill="currentColor" />
            <path
              d="M8 10.5V8a4 4 0 0 1 8 0v2.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            />
          </svg>
          <p class="lock-date relative">{{ clockDate }}</p>
          <p class="lock-time relative">{{ clockTime }}</p>
          <div class="lock-actions absolute inset-x-0 flex justify-between">
            <span class="lock-action">
              <svg viewBox="0 0 24 24">
                <path
                  d="M8 2.5h8l-1 4H9zM9 6.5h6l-1.2 5V21a1 1 0 0 1-1 1h-1.6a1 1 0 0 1-1-1v-9.5z"
                />
              </svg>
            </span>
            <span class="lock-action">
              <svg viewBox="0 0 24 24">
                <path
                  d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"
                />
                <circle cx="12" cy="13" r="3.5" fill="#1b221d" />
              </svg>
            </span>
          </div>
        </div>

        <!-- Applis plein écran -->
        <Transition name="app">
          <div
            v-if="app"
            :key="app"
            class="app-view absolute inset-0 z-20 flex flex-col bg-code"
            :class="`is-${app}`"
            :style="{ transformOrigin: `${origin.x}% ${origin.y}%` }"
            role="dialog"
            :aria-label="TITLES[app] ?? t(`hero.os.${app === 'messages' ? 'contact' : 'projects'}`)"
          >
            <PhoneMessages v-if="app === 'messages'" />
            <PhonePhotos v-else-if="app === 'photos'" />

            <!-- Barre d'outils façon appli Notes (décorative) -->
            <div
              v-if="app === 'json' || app === 'cv'"
              aria-hidden="true"
              class="app-toolbar flex shrink-0 items-center justify-end text-code-value"
            >
              <svg viewBox="0 0 24 24" class="toolbar-icon">
                <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
              </svg>
              <svg viewBox="0 0 24 24" class="toolbar-icon">
                <circle cx="12" cy="12" r="9.5" />
                <circle cx="7.8" cy="12" r="0.6" fill="currentColor" />
                <circle cx="12" cy="12" r="0.6" fill="currentColor" />
                <circle cx="16.2" cy="12" r="0.6" fill="currentColor" />
              </svg>
            </div>

            <template v-if="app === 'json'">
              <p aria-hidden="true" class="note-date text-center text-code-text">{{ noteDate }}</p>
              <ProfileJson compact class="app-json min-h-0 flex-1" @open-cv="openApp('cv')" />

              <div
                aria-hidden="true"
                class="note-toolbar flex shrink-0 items-center justify-between text-code-value"
              >
                <svg viewBox="0 0 24 24" class="toolbar-icon">
                  <circle cx="5" cy="6.5" r="1.8" />
                  <circle cx="5" cy="12" r="1.8" />
                  <circle cx="5" cy="17.5" r="1.8" />
                  <path d="M10 6.5h10M10 12h10M10 17.5h10" />
                </svg>
                <svg viewBox="0 0 24 24" class="toolbar-icon">
                  <path
                    d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"
                  />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
                <svg viewBox="0 0 24 24" class="toolbar-icon">
                  <path
                    d="M14.5 5.5 18.5 9.5M4 20l1-4.5L16 4.5a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19z"
                  />
                </svg>
                <svg viewBox="0 0 24 24" class="toolbar-icon">
                  <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
                  <path d="M17.5 3.5a2 2 0 0 1 3 3L12 15l-4 1 1-4z" />
                </svg>
              </div>
            </template>

            <div
              v-else-if="app === 'cv'"
              class="cv-app flex min-h-0 flex-1 flex-col items-center justify-center text-center text-white"
            >
              <svg viewBox="0 0 40 48" class="cv-icon" aria-hidden="true">
                <path
                  d="M4 2h22l10 10v32a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
                  fill="#f9f9f7"
                />
                <path d="M26 2v10h10" fill="#edece9" />
                <rect x="2" y="26" width="30" height="11" rx="1.5" fill="#c42b1c" />
                <text
                  x="17"
                  y="34.5"
                  text-anchor="middle"
                  font-size="8"
                  font-family="sans-serif"
                  font-weight="700"
                  fill="#fff"
                >
                  PDF
                </text>
              </svg>
              <p class="cv-name font-semibold">CV.pdf</p>
              <p class="cv-owner text-code-text">Hudayfa Koujdal</p>
              <a
                :href="cvUrl"
                target="_blank"
                rel="noopener"
                class="cv-btn bg-white text-[#1d1d20]"
              >
                {{ t('hero.os.openCv') }}
              </a>
              <a :href="cvUrl" download class="cv-btn border border-[#77777f] text-white">
                {{ t('hero.os.download') }}
              </a>
            </div>
          </div>
        </Transition>

        <!-- Indication : où toucher pour revenir à l'accueil -->
        <Transition name="hint" type="transition">
          <button
            v-if="showHomeHint"
            type="button"
            tabindex="-1"
            aria-hidden="true"
            class="home-hint absolute z-30"
            @click="goHome"
          >
            <span class="home-hint-bubble">{{ t('hero.os.homeHint') }}</span>
          </button>
        </Transition>

        <!-- Barre d'accueil : retour à l'écran d'accueil -->
        <button
          type="button"
          class="home-indicator absolute bottom-0 left-1/2 z-30 -translate-x-1/2"
          :class="{ 'is-hinted': showHomeHint, 'is-dark': app === 'messages' }"
          :inert="!app"
          :aria-label="t('hero.os.home')"
          @click="goHome"
        >
          <span></span>
        </button>

        <!-- Écran éteint -->
        <div aria-hidden="true" class="screen-off absolute inset-0 z-40"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ---------- Dimensions : tout est relatif à la largeur du téléphone ---------- */
.phone-scene {
  width: clamp(205px, min(76vw, calc((100svh - 292px) / 2.12)), 300px);
  container-type: inline-size;
  perspective: 900px;
}

/* Cadre en métal clair, comme le laptop : même matière, même lumière venue du haut à gauche. */
.phone {
  position: relative;
  padding: 3.1cqw;
  border-radius: 16cqw;
  background:
    linear-gradient(115deg, rgb(255 255 255 / 0.75), transparent 22% 70%, rgb(255 255 255 / 0.35)),
    linear-gradient(180deg, #f3f3f1, #e8e7e6 50%, #cdccc9);
  box-shadow:
    inset 0 0 0 0.35cqw #fbfafa,
    inset 0 0 0 0.7cqw #c5c5c2,
    0 0 0 0.25cqw #bfbebc,
    0 2cqw 4cqw -1cqw rgb(30 43 33 / 0.35),
    0 14cqw 22cqw -12cqw rgb(30 43 33 / 0.55);
}

/* Bord noir de l'écran, fin et régulier. */
.phone::before {
  content: '';
  position: absolute;
  inset: 1.3cqw;
  border-radius: 14.7cqw;
  background: #0b0d0b;
}

.side-btn {
  position: absolute;
  width: 1.1cqw;
  border-radius: 0.6cqw 0 0 0.6cqw;
  background: linear-gradient(180deg, #b0afad, #f0efee 8% 90%, #b0afad);
  box-shadow: inset 0.25cqw 0 0 #bfbebc;
}

.side-btn-action {
  left: -1.2cqw;
  top: 20%;
  height: 6cqw;
}

.side-btn-vol-up {
  left: -1.2cqw;
  top: 29%;
  height: 11cqw;
}

.side-btn-vol-down {
  left: -1.2cqw;
  top: 38%;
  height: 11cqw;
}

.side-btn-power {
  right: -1.2cqw;
  top: 31%;
  height: 17cqw;
  border-radius: 0 0.6cqw 0.6cqw 0;
  box-shadow: inset -0.25cqw 0 0 #bfbebc;
}

/* Fins à l'écran, larges sous le doigt. */
button.side-btn {
  -webkit-tap-highlight-color: transparent;
  transition: scale 0.15s;
}

button.side-btn::after {
  content: '';
  position: absolute;
  inset: 0 -4cqw 0 -11cqw;
}

button.side-btn-power::after {
  inset: -3cqw -11cqw -3cqw -4cqw;
}

button.side-btn:active {
  scale: 0.6 1;
}

.screen {
  position: relative;
  aspect-ratio: 9 / 19.5;
  overflow: hidden;
  border-radius: 12.9cqw;
  background: #000;
  color: #fff;
  --status-h: 13cqw;
}

/* ---------- Barre d'état ---------- */
.status-bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  column-gap: 4.5cqw;
  height: var(--status-h);
  padding: 0 6cqw;
  font-size: max(10px, 3.4cqw);
  font-weight: 600;
}

/* Heure et icônes collées de part et d'autre de l'îlot, à la même distance. */
.status-time {
  justify-self: end;
}

.status-icons {
  justify-self: start;
}

.island {
  width: 36cqw;
  height: 8cqw;
  border-radius: 9999px;
  background: #000;
}

.status-icon {
  height: 2.8cqw;
  min-height: 8px;
  fill: currentColor;
}

.status-battery {
  height: 3cqw;
}

/* ---------- Îlot ---------- */
.island-touch {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 33;
  width: 44cqw;
  height: 44px;
  translate: -50% 0;
}

.island-panel {
  position: absolute;
  top: 2.5cqw;
  left: 50%;
  z-index: 32;
  display: flex;
  align-items: center;
  gap: 3cqw;
  width: 88cqw;
  height: 26cqw;
  padding: 7cqw 5cqw 3cqw 6cqw;
  background: #000;
  font-size: max(12px, 4cqw);
  font-weight: 600;
  line-height: 1.25;
  translate: -50% 0;
  clip-path: inset(0 26cqw 18cqw round 4cqw);
  transition: clip-path 0.45s cubic-bezier(0.3, 1.2, 0.4, 1);
}

.island-panel.is-open {
  clip-path: inset(0 round 9cqw);
}

.island-panel > * {
  opacity: 0;
  transition: opacity 0.2s;
}

.island-panel.is-open > * {
  opacity: 1;
  transition-delay: 0.15s;
}

.island-panel p {
  flex: 1;
}

.live {
  width: 2.6cqw;
  height: 2.6cqw;
  border-radius: 50%;
  background: #58d272;
}

.island-panel button {
  position: relative;
  z-index: 34;
  display: grid;
  place-items: center;
  width: 13cqw;
  height: 13cqw;
  border-radius: 50%;
  background: #2f8a4a;
}

.island-panel svg {
  width: 6cqw;
  fill: none;
  stroke: #fff;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ---------- Volume ---------- */
.volume {
  position: absolute;
  top: 30%;
  left: 3.5cqw;
  z-index: 31;
  width: 4cqw;
  height: 40cqw;
  overflow: hidden;
  border-radius: 9px;
  background: rgb(20 24 44 / 0.7);
  opacity: 0;
  pointer-events: none;
  transform: translateX(-10cqw);
  transition:
    opacity 0.25s,
    transform 0.35s var(--ease-spring);
}

.volume.is-shown {
  opacity: 1;
  transform: none;
}

.volume span {
  position: absolute;
  inset: 0;
  background: #fff;
  transform-origin: 50% 100%;
  transition: transform 0.2s;
}

/* ---------- Écran d'accueil ---------- */
.home {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 5cqw;
  padding: calc(var(--status-h) + 4cqw) 5cqw 5cqw;
  user-select: none;
  -webkit-touch-callout: none;
  transition:
    transform 0.35s var(--ease-out),
    opacity 0.25s;
}

/* Derrière une appli ouverte, l'accueil recule. */
.home.is-behind {
  opacity: 0;
  transform: scale(0.92);
}

.home button,
.home a {
  -webkit-tap-highlight-color: transparent;
}

.widget {
  overflow: hidden;
  border-radius: 7cqw;
  background: rgb(27 34 68 / 0.62);
  text-align: left;
  transition: transform 0.2s var(--ease-out);
}

.widget:active {
  transform: scale(0.96);
}

.profile {
  display: flex;
  align-items: center;
  gap: 3.5cqw;
  padding: 4cqw;
}

.badge {
  display: grid;
  flex: none;
  place-items: center;
  width: 15cqw;
  height: 15cqw;
  border-radius: 4.5cqw;
  background: #fff;
  color: var(--color-green);
}

.badge svg {
  width: 62%;
}

.who {
  display: grid;
  gap: 0.6cqw;
  font-size: max(11px, 3.7cqw);
  line-height: 1.25;
}

.who strong {
  font-size: max(14px, 5cqw);
  letter-spacing: -0.02em;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4cqw;
}

.photo {
  position: relative;
  aspect-ratio: 0.88;
}

.photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  opacity: 0;
  animation: photos 15s linear calc(var(--i) * 5s - 0.6s) infinite;
}

@keyframes photos {
  0% {
    opacity: 0;
    transform: scale(1.12);
  }
  4%,
  33% {
    opacity: 1;
  }
  38%,
  to {
    opacity: 0;
    transform: none;
  }
}

.photo span {
  position: absolute;
  inset: auto 0 0;
  padding: 8cqw 3cqw 3cqw;
  background: linear-gradient(transparent, rgb(12 16 36 / 0.85));
  font-size: max(10.5px, 3.8cqw);
  font-weight: 700;
}

.app-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-content: space-between;
  gap: 3cqw 2cqw;
}

.app-icon {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.3cqw;
  width: 100%;
  cursor: pointer;
}

.app-tile {
  width: 16cqw;
  transition: transform 0.15s ease;
}

.app-icon:active .app-tile {
  transform: scale(0.9);
}

.home :focus-visible,
.island-touch:focus-visible {
  outline: 2px solid #f9f9f7;
  outline-offset: -2px;
}

.app-icon:focus-visible {
  outline-offset: 1cqw;
  border-radius: 4.2cqw;
}

.app-label {
  max-width: 28cqw;
  overflow: hidden;
  font-size: max(9px, 3.1cqw);
  letter-spacing: -0.03em;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
}

.sky-touch {
  flex: 1;
  min-height: 0;
}

.dock {
  display: flex;
  justify-content: space-around;
  padding: 3cqw 4cqw;
  border-radius: 9cqw;
  background: rgb(255 255 255 / 0.22);
}

.dock .app-icon {
  width: auto;
}

/* Appui long : les icônes tremblent, chacune à son rythme. */
.is-jiggling .app-icon {
  animation: jiggle 0.26s ease-in-out infinite alternate;
}

.is-jiggling :where(li:nth-child(even)) .app-icon,
.is-jiggling :where(.dock) .app-icon:where(:nth-child(2)) {
  animation-delay: -0.13s;
  animation-duration: 0.3s;
}

.is-jiggling .widget {
  animation: jiggle-soft 0.3s ease-in-out infinite alternate;
}

.is-jiggling .app-icon::before {
  content: '';
  position: absolute;
  top: -1.6cqw;
  left: calc(50% - 10cqw);
  z-index: 1;
  width: 5.4cqw;
  height: 5.4cqw;
  border-radius: 50%;
  background:
    linear-gradient(#33363f, #33363f) center / 2.6cqw 0.6cqw no-repeat,
    #e6e6ea;
}

@keyframes jiggle {
  from {
    transform: rotate(-2.6deg);
  }
  to {
    transform: rotate(2.6deg);
  }
}

@keyframes jiggle-soft {
  from {
    transform: rotate(-0.7deg);
  }
  to {
    transform: rotate(0.7deg);
  }
}

/* « Supprimée » : elle tombe hors de l'écran, puis revient comme si de rien n'était. */
.home .app-icon.is-falling {
  z-index: 5;
  animation: fall 2s both;
}

.is-falling::before {
  opacity: 0;
}

@keyframes fall {
  0% {
    transform: none;
    animation-timing-function: cubic-bezier(0.3, -0.4, 0.8, 0.6);
  }
  42% {
    opacity: 1;
    transform: translateY(190cqw) rotate(140deg);
  }
  43% {
    opacity: 0;
    transform: translateY(190cqw);
  }
  78% {
    opacity: 0;
    transform: scale(0);
    animation-timing-function: cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

/* ---------- Applis ---------- */
.app-view {
  padding-top: var(--status-h);
}

.app-toolbar {
  gap: 4.5cqw;
  height: 10cqw;
  padding: 0 5cqw;
}

.toolbar-icon {
  width: max(16px, 6cqw);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.note-date {
  font-size: max(10px, 3.2cqw);
}

.note-toolbar {
  height: 16cqw;
  padding: 0 7cqw 8cqw;
}

/* 18 lignes compactes : la ligne la plus longue (~40 caractères) tient dans la largeur. */
.app-json {
  padding: 2.5cqw 4.5cqw 2cqw;
  font-size: max(10.5px, 3.55cqw);
  line-height: 1.55;
}

.cv-app {
  gap: 2.5cqw;
  padding: 6cqw 8cqw 12cqw;
}

.cv-icon {
  width: 22cqw;
  margin-bottom: 2cqw;
}

.cv-name {
  font-size: max(14px, 5cqw);
}

.cv-owner {
  margin-bottom: 4cqw;
  font-size: max(12px, 3.8cqw);
}

.cv-btn {
  width: 100%;
  padding: 3cqw 0;
  border-radius: 3.5cqw;
  font-size: max(13px, 4.2cqw);
  font-weight: 600;
}

.home-indicator {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 45cqw;
  height: 44px;
  padding-bottom: 2.2cqw;
}

.home-indicator span {
  width: 36cqw;
  height: 1.4cqw;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.85);
}

.home-indicator.is-dark span {
  background: #1c1f1d;
}

.status-bar.is-dark {
  color: #1c1f1d;
}

.home-indicator.is-hinted span {
  animation: indicator-pulse 1.6s ease-in-out infinite;
}

/* ---------- Bulle d'aide : barre d'accueil ---------- */
.home-hint {
  left: 50%;
  bottom: 8.5cqw;
  transform: translateX(-50%);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  animation: hint-bob 1.6s ease-in-out infinite;
}

.home-hint-bubble {
  position: relative;
  display: block;
  padding: 2cqw 3.5cqw;
  border-radius: 3cqw;
  background: #f9f9f7;
  color: #1f2b22;
  font-size: max(11px, 3.4cqw);
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 1.5cqw 4cqw rgb(0 0 0 / 0.35);
}

/* Pointe de la bulle, dirigée vers la barre d'accueil. */
.home-hint-bubble::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 100%;
  border: 2cqw solid transparent;
  border-top-color: #f9f9f7;
  transform: translateX(-50%);
}

.hint-enter-active,
.hint-leave-active {
  transition: opacity 0.3s ease;
}

.hint-enter-from,
.hint-leave-to {
  opacity: 0;
}

@keyframes hint-bob {
  0%,
  100% {
    transform: translate(-50%, 0);
  }
  50% {
    transform: translate(-50%, -1.5cqw);
  }
}

@keyframes indicator-pulse {
  0%,
  100% {
    background: rgb(255 255 255 / 0.85);
    box-shadow: 0 0 0 0 rgb(244 241 232 / 0);
  }
  50% {
    background: #fff;
    box-shadow: 0 0 0 1.2cqw rgb(244 241 232 / 0.35);
  }
}

.is-messages {
  background: #fff;
  color: #1c1f1d;
}

.is-photos {
  background: #101211;
}

/* L'appli sort de son icône et y retourne. */
.app-enter-active,
.app-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.38s cubic-bezier(0.25, 0.95, 0.3, 1),
    border-radius 0.38s;
}

.app-enter-from,
.app-leave-to {
  border-radius: 16cqw;
  opacity: 0;
  transform: scale(0.12);
}

/* ---------- Écran de verrouillage ---------- */
.lock-screen {
  z-index: 28;
  padding-top: calc(var(--status-h) + 3cqw);
  text-shadow: 0 1px 3px rgb(0 0 0 / 0.3);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-100%);
  transition:
    transform 0.45s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.45s ease;
}

.is-locked .lock-screen {
  opacity: 1;
  transform: none;
}

.lock-icon {
  width: 5cqw;
  min-width: 12px;
}

.lock-date {
  margin-top: 3cqw;
  font-size: max(12px, 4.6cqw);
  font-weight: 600;
}

.lock-date::first-letter {
  text-transform: uppercase;
}

.lock-time {
  font-size: 24cqw;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
}

.lock-actions {
  bottom: 9cqw;
  padding: 0 11cqw;
}

.lock-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 13cqw;
  height: 13cqw;
  border-radius: 9999px;
  background: rgb(0 0 0 / 0.28);
  backdrop-filter: blur(8px);
}

.lock-action svg {
  width: 6cqw;
  fill: #fff;
}

/* Sur l'écran de verrouillage, l'heure est au centre : pas dans la barre d'état. */
.status-time {
  transition: opacity 0.3s ease;
}

.is-locked .status-time {
  opacity: 0;
}

/* ---------- Écran éteint ---------- */
.screen-off {
  background: #000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease-in;
}

.is-off .screen-off {
  opacity: 1;
  pointer-events: auto;
}

/* ---------- Séquence d'ouverture ---------- */
.intro .phone {
  animation: phone-in 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.intro .screen-off {
  animation: screen-on 0.25s ease-out 0.1s both;
}

/* Écran de verrouillage, déverrouillage (0,4 s), puis les widgets et les icônes. */
.intro .lock-screen {
  animation: unlock 0.3s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both;
}

.intro .status-time {
  animation: fade-in 0.2s ease 0.6s both;
}

.intro .widget,
.intro .app-grid li,
.intro .dock {
  animation: pop 0.45s cubic-bezier(0.3, 1.4, 0.6, 1) 0.45s backwards;
}

.intro .photo {
  animation-delay: 0.52s;
}

.intro .app-grid li {
  animation-delay: 0.58s;
}

.intro .app-grid li:nth-child(n + 3) {
  animation-delay: 0.66s;
}

.intro .dock {
  animation-delay: 0.7s;
}

@keyframes unlock {
  from {
    opacity: 1;
    transform: none;
  }
  to {
    opacity: 0;
    transform: translateY(-100%);
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes phone-in {
  from {
    opacity: 0;
    transform: translateY(12%) rotateX(20deg) rotateZ(-3deg);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes screen-on {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .photo img:first-child {
    opacity: 1;
  }

  .intro .phone,
  .intro .screen-off,
  .intro .lock-screen,
  .intro .status-time,
  .intro .widget,
  .intro .app-grid li,
  .intro .dock,
  .home-hint,
  .home-indicator.is-hinted span {
    animation: none !important;
  }
}
</style>
