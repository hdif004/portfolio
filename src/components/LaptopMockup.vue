<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import OsIcon from './OsIcon.vue'
import OsWallpaper from './OsWallpaper.vue'
import OsWindow from './OsWindow.vue'
import BatteryIcon from './BatteryIcon.vue'
import ProfileJson from './ProfileJson.vue'
import { useBattery } from '../composables/useBattery.js'
import { navigateTo } from '../navigation.js'
import {
  chassis,
  EYE,
  LID_HEIGHT,
  LID_RADIUS,
  LID_THICKNESS,
  lidFacets,
  PERSPECTIVE,
  TOTAL_HEIGHT,
} from '../laptopGeometry.js'

/**
 * L'ordinateur de la hero. Le parent fixe sa largeur (`--w`) et sa fermeture (`--close`, de 0 ouvert
 * à 1 fermé, avec l'attribut `data-closing` tant que le capot bouge).
 *
 * `intro` : la séquence d'ouverture (CSS) est en cours. Les styles de base décrivent l'état final :
 * sans animation, tout est directement lisible et utilisable.
 */
defineProps({
  intro: { type: Boolean, default: false },
})
const emit = defineEmits(['interact'])

const geometry = {
  '--p': PERSPECTIVE,
  '--eye': EYE,
  '--lid-h': LID_HEIGHT,
  '--lid-t': LID_THICKNESS,
  '--lid-r': LID_RADIUS,
  '--total-h': TOTAL_HEIGHT,
}
const viewBox = `-20 60 140 ${(TOTAL_HEIGHT - 60 + 9).toFixed(2)}`

const { t, locale } = useI18n()
const { level: batteryLevel, charging: batteryCharging } = useBattery()
const batteryPercent = computed(() =>
  batteryLevel.value === null
    ? ''
    : new Intl.NumberFormat(locale.value, { style: 'percent' }).format(batteryLevel.value),
)

const GITHUB_URL = 'https://github.com/hdif004'
const cvUrl = `${import.meta.env.BASE_URL}CV.pdf`

/**
 * Horloge de la barre des tâches : l'heure réelle du visiteur. Elle n'est posée qu'une fois
 * monté côté client, pour que le HTML pré-rendu et l'hydratation restent identiques.
 */
const now = ref(null)
let clockTimer

onMounted(() => {
  now.value = new Date()
  clockTimer = setInterval(() => (now.value = new Date()), 15000)
})
onBeforeUnmount(() => clearInterval(clockTimer))

const clockTime = computed(() =>
  now.value
    ? now.value.toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit' })
    : '',
)
const clockDate = computed(() =>
  now.value
    ? now.value.toLocaleDateString(locale.value, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    : '',
)

/* ---------- Fenêtres ---------- */

const windows = reactive({
  json: { open: true, minimized: false, maximized: false },
  cv: { open: false, minimized: false, maximized: false, loaded: false },
})
const activeWindow = ref('json')

const isShown = (id) => windows[id].open && !windows[id].minimized

const openWindow = (id) => {
  emit('interact')
  Object.assign(windows[id], { open: true, minimized: false })
  if (id === 'cv') windows.cv.loaded = true
  activeWindow.value = id
}

const closeWindow = (id) => {
  windows[id].open = false
  if (activeWindow.value === id) activeWindow.value = null
}

const minimizeWindow = (id) => {
  windows[id].minimized = true
  if (activeWindow.value === id) activeWindow.value = null
}

/** Bouton { } de la barre des tâches : dégage le bureau, comme l'accueil du téléphone. */
const showDesktop = () => {
  emit('interact')
  for (const id in windows) if (isShown(id)) minimizeWindow(id)
}

/** Icône de la barre des tâches : ouvre, restaure, ou réduit la fenêtre déjà au premier plan. */
const toggleFromTaskbar = (id) => {
  emit('interact')
  if (isShown(id) && activeWindow.value === id) minimizeWindow(id)
  else openWindow(id)
}

const taskbarApps = computed(() => [
  { id: 'json', label: 'hudayfa.json', run: () => toggleFromTaskbar('json') },
  { id: 'cv', label: 'CV.pdf', run: () => toggleFromTaskbar('cv') },
  { id: 'projects', label: t('hero.os.projects'), run: () => navigateTo('projects') },
  { id: 'github', label: 'GitHub', href: GITHUB_URL },
  { id: 'contact', icon: 'mail', label: t('hero.os.contact'), run: () => navigateTo('contact') },
])

/* ---------- Icônes du bureau ---------- */

const desktopIcons = computed(() => [
  { id: 'json', label: 'hudayfa.json', run: () => openWindow('json') },
  { id: 'cv', label: 'CV.pdf', run: () => openWindow('cv') },
  { id: 'projects', label: t('hero.os.projects'), run: () => navigateTo('projects') },
])

const selectedIcon = ref(null)

/**
 * Comme sur un vrai bureau : un clic sélectionne, un double-clic ouvre. Au clavier (detail 0)
 * et sur écran tactile, un seul appui ouvre directement.
 */
const onIconClick = (event, icon) => {
  emit('interact')
  selectedIcon.value = icon.id
  const coarse = window.matchMedia('(pointer: coarse)').matches
  if (event.detail === 0 || coarse) icon.run()
}
</script>

<template>
  <div class="laptop" :class="{ intro }" :style="geometry">
    <!-- Châssis : immobile, donc en SVG projeté (voir laptopGeometry.js) -->
    <svg class="chassis" :viewBox="viewBox" aria-hidden="true">
      <defs>
        <filter id="lap-blur-wide" x="-20%" y="-150%" width="140%" height="400%">
          <feGaussianBlur stdDeviation="3.2 1.5" />
        </filter>
        <filter id="lap-blur-contact" x="-5%" y="-150%" width="110%" height="400%">
          <feGaussianBlur stdDeviation=".7 .28" />
        </filter>
        <linearGradient id="lap-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c5c5c2" />
          <stop offset=".07" stop-color="#e9e9e7" />
          <stop offset=".3" stop-color="#f0efee" />
          <stop offset=".8" stop-color="#f5f4f3" />
          <stop offset="1" stop-color="#efeeed" />
        </linearGradient>
        <linearGradient id="lap-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset=".22" stop-color="#fff" stop-opacity=".38" />
          <stop offset=".42" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#6f6c60" stop-opacity=".12" />
        </linearGradient>
        <linearGradient id="lap-front" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#afaeab" />
          <stop offset=".016" stop-color="#e0e0de" />
          <stop offset=".035" stop-color="#f3f3f1" />
          <stop offset=".3" stop-color="#eeedec" />
          <stop offset=".75" stop-color="#e7e7e5" />
          <stop offset=".965" stop-color="#eeeeec" />
          <stop offset=".984" stop-color="#c2c1bf" />
          <stop offset="1" stop-color="#a6a5a3" />
        </linearGradient>
        <linearGradient id="lap-front-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".3" />
          <stop offset=".45" stop-color="#000" stop-opacity="0" />
          <stop offset="1" stop-color="#2b2a22" stop-opacity=".42" />
        </linearGradient>
        <linearGradient id="lap-key" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2b2e2b" />
          <stop offset="1" stop-color="#3b3e3a" />
        </linearGradient>
        <linearGradient id="lap-pad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ebebe9" />
          <stop offset="1" stop-color="#f2f2f0" />
        </linearGradient>
        <linearGradient id="lap-notch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#a4a3a0" />
          <stop offset="1" stop-color="#c9c8c5" />
        </linearGradient>
      </defs>

      <!-- Ombres au sol : large et diffuse, puis de contact -->
      <rect
        x="-6"
        :y="TOTAL_HEIGHT - 2.4"
        width="112"
        height="5"
        rx="2.5"
        fill="#1e2b21"
        opacity=".3"
        filter="url(#lap-blur-wide)"
      />
      <rect
        x="-7.5"
        :y="TOTAL_HEIGHT - 0.7"
        width="115"
        height="1.1"
        rx=".5"
        fill="#141c16"
        opacity=".75"
        filter="url(#lap-blur-contact)"
      />

      <path :d="chassis.front" fill="url(#lap-front)" />
      <path :d="chassis.front" fill="url(#lap-front-shade)" />
      <path :d="chassis.top" fill="url(#lap-top)" />
      <path :d="chassis.top" fill="url(#lap-sheen)" />
      <path :d="chassis.notch" fill="url(#lap-notch)" />
      <path :d="chassis.edge" fill="none" stroke="#fefefe" stroke-width=".16" />

      <path :d="chassis.hinge" fill="#232622" />
      <path :d="chassis.well" fill="#e4e4e2" stroke="#c5c5c2" stroke-width=".07" />
      <path :d="chassis.keySides" fill="#111311" />
      <path :d="chassis.keyTops" fill="url(#lap-key)" stroke="#565a54" stroke-width=".05" />
      <path :d="chassis.trackpad" fill="url(#lap-pad)" stroke="#c7c7c4" stroke-width=".12" />

      <!-- Le capot fait de l'ombre au clavier en se refermant -->
      <path :d="chassis.top" class="lid-shadow" fill="#141a15" />
    </svg>

    <div class="stage">
      <div class="lid">
        <!-- Tranche avant et coins du capot, visibles quand il se referme -->
        <span aria-hidden="true" class="lid-edge"></span>
        <span
          v-for="facet in lidFacets"
          :key="facet.angle"
          aria-hidden="true"
          class="lid-facet"
          :class="facet.side > 0 ? 'is-left' : 'is-right'"
          :style="{ '--a': `${facet.angle}deg`, '--shade': facet.shade }"
        ></span>

        <!-- Dos du capot -->
        <div aria-hidden="true" class="lid-back"><span class="lid-mark">{}</span></div>

        <div class="lid-front">
          <span aria-hidden="true" class="camera"></span>
          <div class="screen os-theme">
            <div
              class="desktop absolute inset-0"
              role="region"
              :aria-label="t('hero.os.desktop')"
              @click.self="selectedIcon = null"
            >
              <OsWallpaper />

              <!-- Icônes du bureau -->
              <ul class="icons" @click.self="selectedIcon = null">
                <li v-for="icon in desktopIcons" :key="icon.id">
                  <button
                    type="button"
                    class="desk-icon"
                    :class="{ selected: selectedIcon === icon.id }"
                    @click="onIconClick($event, icon)"
                    @dblclick="icon.run()"
                  >
                    <OsIcon class="desk-tile" :name="icon.id" />
                    <span class="icon-label">{{ icon.label }}</span>
                  </button>
                </li>
              </ul>

              <!-- Fenêtre : hudayfa.json -->
              <Transition :name="windows.json.minimized ? 'minimize' : 'win'">
                <OsWindow
                  v-show="isShown('json')"
                  class="intro-window"
                  title="hudayfa.json"
                  :maximized="windows.json.maximized"
                  :active="activeWindow === 'json'"
                  :windowed="{
                    top: '3.6cqw',
                    left: '17%',
                    right: '7%',
                    bottom: 'calc(var(--taskbar-h) + 3.6cqw)',
                  }"
                  @focus="activeWindow = 'json'"
                  @minimize="minimizeWindow('json')"
                  @toggle-maximize="windows.json.maximized = !windows.json.maximized"
                  @close="closeWindow('json')"
                >
                  <ProfileJson class="code h-full" @open-cv="openWindow('cv')" />
                </OsWindow>
              </Transition>

              <!-- Fenêtre : CV.pdf (l'iframe n'est créée qu'à la première ouverture) -->
              <Transition :name="windows.cv.minimized ? 'minimize' : 'win'">
                <OsWindow
                  v-if="windows.cv.loaded"
                  v-show="isShown('cv')"
                  title="CV.pdf"
                  light
                  :maximized="windows.cv.maximized"
                  :active="activeWindow === 'cv'"
                  :windowed="{
                    top: '1.8cqw',
                    left: '27%',
                    right: '4%',
                    bottom: 'calc(var(--taskbar-h) + 1.8cqw)',
                  }"
                  @focus="activeWindow = 'cv'"
                  @minimize="minimizeWindow('cv')"
                  @toggle-maximize="windows.cv.maximized = !windows.cv.maximized"
                  @close="closeWindow('cv')"
                >
                  <template #actions>
                    <a
                      :href="cvUrl"
                      download
                      class="download"
                      :aria-label="t('hero.os.download')"
                      :title="t('hero.os.download')"
                    >
                      <svg viewBox="0 0 10 10" aria-hidden="true">
                        <path d="M5 1v6M2.5 4.5 5 7l2.5-2.5M1.5 9h7" />
                      </svg>
                    </a>
                  </template>
                  <div class="relative h-full bg-[#525659]">
                    <p
                      class="pdf-fallback absolute inset-0 flex flex-col items-center justify-center gap-[1cqw] p-[3cqw] text-center text-white"
                    >
                      {{ t('hero.os.cvFallback') }}
                      <a
                        :href="cvUrl"
                        download
                        class="rounded bg-white px-[1.5cqw] py-[0.6cqw] font-semibold text-[#1d1d20]"
                      >
                        {{ t('hero.os.download') }}
                      </a>
                    </p>
                    <iframe
                      :src="`${cvUrl}#navpanes=0&view=FitH`"
                      :title="t('hero.os.cvTitle')"
                      class="relative h-full w-full border-0"
                    ></iframe>
                  </div>
                </OsWindow>
              </Transition>

              <!-- Barre des tâches -->
              <div class="taskbar">
                <div class="task-apps">
                  <button
                    type="button"
                    class="task-app start"
                    :aria-label="t('hero.os.home')"
                    @click="showDesktop"
                  >
                    <span aria-hidden="true" class="start-mark">{ }</span>
                    <span aria-hidden="true" class="task-label">{{ t('hero.os.home') }}</span>
                  </button>
                  <component
                    :is="app.href ? 'a' : 'button'"
                    v-for="app in taskbarApps"
                    :key="app.id"
                    :type="app.href ? undefined : 'button'"
                    :href="app.href"
                    :target="app.href && '_blank'"
                    :rel="app.href && 'noopener noreferrer'"
                    class="task-app"
                    :class="{ 'is-active': activeWindow === app.id && isShown(app.id) }"
                    :aria-label="app.label"
                    @click="app.run?.()"
                  >
                    <OsIcon class="task-tile" :name="app.icon ?? app.id" />
                    <span aria-hidden="true" class="task-label">{{ app.label }}</span>
                    <span v-if="windows[app.id]?.open" class="task-line"></span>
                  </component>
                </div>
                <div aria-hidden="true" class="tray">
                  <span class="tray-battery">
                    <BatteryIcon :level="batteryLevel" :charging="batteryCharging" />
                    <span v-if="batteryPercent">{{ batteryPercent }}</span>
                  </span>
                  <span class="tray-clock">
                    <span>{{ clockTime }}</span>
                    <span>{{ clockDate }}</span>
                  </span>
                </div>
              </div>
            </div>
            <!-- Reflet et assombrissement pendant la fermeture -->
            <div aria-hidden="true" class="glare"></div>
            <div aria-hidden="true" class="screen-dim"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ---------- Dimensions : 1 u = 1 % de la largeur du capot ---------- */
.laptop {
  --u: calc(var(--w) / 100);
  position: relative;
  width: var(--w);
  height: calc(var(--total-h) * var(--u));
}

.chassis {
  position: absolute;
  left: calc(-20 * var(--u));
  top: calc(60 * var(--u));
  width: calc(140 * var(--u));
  max-width: none;
  overflow: visible;
  pointer-events: none;
}

/* ---------- Capot ---------- */
.stage {
  position: relative;
  perspective: calc(var(--p) * var(--u));
  perspective-origin: 50% calc((var(--lid-h) - var(--eye)) * var(--u));
}

.lid {
  position: relative;
  height: calc(var(--lid-h) * var(--u));
  transform-origin: 50% 100%;
}

/*
 * Au repos, aucune transformation : l'écran est dessiné à plat, le texte reste parfaitement net.
 * La 3D ne sert que pendant l'ouverture et la fermeture.
 */
.laptop.intro .lid,
[data-closing] .lid {
  transform-style: preserve-3d;
}

[data-closing] .lid {
  transform: rotateX(calc(var(--close) * -90deg));
}

.lid-front {
  position: relative;
  height: 100%;
  padding: calc(1.95 * var(--u)) calc(1.3 * var(--u)) 0;
  border-radius: calc(var(--lid-r) * var(--u)) calc(var(--lid-r) * var(--u)) calc(0.9 * var(--u))
    calc(0.9 * var(--u));
  background: linear-gradient(#0d0e0d, #151715);
  /* Du bord vers l'intérieur : arête de métal, puis joint sombre. */
  box-shadow:
    inset 0 0 0 calc(0.1 * var(--u)) #fafaf9,
    inset 0 0 0 calc(0.34 * var(--u)) #e2e1df,
    inset 0 0 0 calc(0.42 * var(--u)) #000;
  backface-visibility: hidden;
}

.camera {
  position: absolute;
  top: calc(0.92 * var(--u));
  left: 50%;
  width: calc(0.62 * var(--u));
  height: calc(0.62 * var(--u));
  border-radius: 50%;
  background: radial-gradient(circle at 38% 35%, #56707c 0 12%, #17222a 45%, #060807 75%);
  transform: translateX(-50%);
}

.lid-back,
.lid-edge,
.lid-facet {
  display: none;
  position: absolute;
  pointer-events: none;
  backface-visibility: hidden;
}

.laptop.intro .lid-back,
.laptop.intro .lid-edge,
.laptop.intro .lid-facet,
[data-closing] .lid-back,
[data-closing] .lid-edge,
[data-closing] .lid-facet {
  display: block;
}

/* Vu capot fermé : la charnière est au fond, le bord d'ouverture vers le visiteur. */
.lid-back {
  inset: 0;
  border-radius: calc(var(--lid-r) * var(--u)) calc(var(--lid-r) * var(--u)) calc(0.9 * var(--u))
    calc(0.9 * var(--u));
  background:
    linear-gradient(100deg, transparent 18%, rgb(255 255 255 / 0.5) 38%, transparent 58%),
    linear-gradient(180deg, #f2f2f1, #ececea 55%, #e3e2e1);
  box-shadow: inset 0 0 0 calc(0.18 * var(--u)) #fbfafa;
  transform: translateZ(calc(var(--lid-t) * var(--u) * -1)) rotateY(180deg);
}

.lid-mark {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #c2c1be;
  font: 700 calc(13 * var(--u)) / 1 var(--font-mono);
  text-shadow: 0 calc(-0.12 * var(--u)) 0 #fdfdfc;
}

.lid-edge {
  backface-visibility: visible;
  top: 0;
  left: calc(var(--lid-r) * var(--u));
  right: calc(var(--lid-r) * var(--u));
  height: calc(var(--lid-t) * var(--u));
  background:
    linear-gradient(180deg, rgb(40 39 32 / 0.5), transparent 35%, rgb(255 255 255 / 0.35)),
    linear-gradient(90deg, #f0efee, #e8e8e6 45%, #ebebe9);
  transform-origin: 50% 0;
  transform: rotateX(-90deg);
}

.lid-facet {
  --facet-w: calc(var(--lid-r) * var(--u) * 0.3);
  top: calc(var(--lid-r) * var(--u));
  width: var(--facet-w);
  height: calc(var(--lid-t) * var(--u));
  background:
    linear-gradient(180deg, rgb(40 39 32 / 0.5), transparent 35%, rgb(255 255 255 / 0.35)),
    color-mix(in srgb, #f0efee calc(var(--shade) * 100%), #b5b5b3);
  transform-origin: 50% 0;
  transform: rotateZ(var(--a)) translateY(calc(var(--lid-r) * var(--u))) rotateX(-90deg);
}

.lid-facet.is-left {
  left: calc(var(--lid-r) * var(--u) - var(--facet-w) / 2);
}

.lid-facet.is-right {
  right: calc(var(--lid-r) * var(--u) - var(--facet-w) / 2);
}

.lid-shadow {
  opacity: calc(var(--close, 0) * 0.55);
}

.glare,
.screen-dim {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* Le reflet glisse un peu avec la souris. */
.glare {
  right: -20%;
  left: -20%;
  transform: translateX(calc(var(--mx, 0) * -4%));
  z-index: 45;
  background: linear-gradient(
    115deg,
    rgb(255 255 255 / 0.06) 0%,
    rgb(255 255 255 / 0.015) 30%,
    transparent 30.2%
  );
}

.screen-dim {
  z-index: 50;
  background: #000;
  opacity: calc(var(--close, 0) * 0.85);
}

/* ---------- Écran : tailles relatives à la largeur de l'écran ---------- */
.screen {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: calc(0.5 * var(--u));
  background: #000;
  container-type: inline-size;
  --taskbar-h: max(30px, 6cqw);
}

.icons {
  position: absolute;
  top: 2.4cqw;
  left: 1.4cqw;
  display: grid;
  gap: 1.2cqw;
}

.desk-icon {
  display: grid;
  justify-items: center;
  gap: 0.6cqw;
  width: max(64px, 13cqw);
  padding: 0.7cqw 0;
  border-radius: 1cqw;
  color: #fff;
  cursor: default;
}

.desk-tile {
  width: 5.4cqw;
  transition: transform 0.3s var(--ease-spring);
}

.desk-icon:hover .desk-tile {
  transform: scale(1.08);
}

.desk-icon.selected {
  background: rgb(255 255 255 / 0.2);
}

.desk-icon:focus-visible,
.task-app:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 0;
}

.icon-label {
  font-size: max(10px, 1.3cqw);
  font-weight: 600;
  line-height: 1.2;
  text-shadow: 0 1px 3px rgb(10 14 32 / 0.8);
}

/* ---------- Barre des tâches : applications au centre, batterie et heure à droite ---------- */
.taskbar {
  position: absolute;
  inset: auto 0 0;
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--taskbar-h);
  padding-inline: 1.4cqw;
  background: rgb(24 28 50 / 0.72);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.12);
  backdrop-filter: blur(16px);
  color: #fff;
}

.task-apps {
  display: flex;
  grid-column: 2;
  gap: 0.5cqw;
}

.task-app {
  position: relative;
  display: grid;
  place-items: center;
  width: max(26px, 5cqw);
  height: max(26px, 5cqw);
  border-radius: 1cqw;
  cursor: pointer;
  transition: background-color 0.2s;
}

.task-app:hover,
.task-app.is-active {
  background: rgb(255 255 255 / 0.14);
}

.task-tile {
  width: max(18px, 3.5cqw);
}

.task-tile,
.start-mark {
  transition: transform 0.3s var(--ease-spring);
}

.start-mark {
  font: 800 max(11px, 1.9cqw) / 1 var(--font-mono);
  letter-spacing: -0.25em;
  text-indent: -0.25em;
}

@media (hover: hover) {
  .task-app:hover .task-tile,
  .task-app:hover .start-mark {
    transform: translateY(-6%) scale(1.12);
  }
}

.task-app:active .task-tile,
.task-app:active .start-mark {
  transform: scale(0.88);
}

.task-label {
  position: absolute;
  bottom: calc(100% + 1.2cqw);
  left: 50%;
  padding: 0.5cqw 1cqw;
  border-radius: 0.8cqw;
  background: #2b2b2f;
  font-size: max(10px, 1.25cqw);
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, 4px);
  transition:
    opacity 0.15s,
    transform 0.2s;
  pointer-events: none;
}

.task-app:hover .task-label,
.task-app:focus-visible .task-label {
  opacity: 1;
  transform: translate(-50%, 0);
}

/* Trait sous une application ouverte ; il s'allonge quand elle est au premier plan. */
.task-line {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 1.8cqw;
  height: max(2px, 0.3cqw);
  border-radius: 9px;
  background: #f2c78a;
  transform: translateX(-50%) scaleX(0.4);
  transition: transform 0.3s var(--ease-spring);
}

.is-active .task-line {
  transform: translateX(-50%);
}

.tray {
  display: flex;
  grid-column: 3;
  align-items: center;
  justify-content: flex-end;
  gap: 1.4cqw;
  font-size: max(9.5px, 1.25cqw);
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}

.tray-battery {
  display: flex;
  align-items: center;
  gap: 0.6cqw;
}

.tray-battery svg {
  width: max(16px, 2.3cqw);
}

.tray-clock {
  display: grid;
  text-align: right;
}

.download {
  display: grid;
  place-items: center;
  width: max(24px, 3.4cqw);
  height: 100%;
}

.download svg {
  width: max(10px, 1.4cqw);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.intro-window {
  transform-origin: 42% 112%;
}

.code {
  padding: 1.7cqw 2.2cqw;
  font-size: max(10.5px, 1.72cqw);
  line-height: 1.5;
}

.pdf-fallback {
  font-size: max(9px, 1.6cqw);
}

/* ---------- Ouverture / fermeture des fenêtres ---------- */
.win-enter-active,
.win-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.win-enter-from,
.win-leave-to {
  opacity: 0;
  transform: scale(0.94) translateY(2%);
}

/* Réduire : la fenêtre plonge dans la barre des tâches. */
.minimize-leave-active {
  transform-origin: 42% 112%;
  transition:
    opacity 0.32s ease-in,
    transform 0.34s cubic-bezier(0.5, 0, 0.8, 0.5);
}

.minimize-leave-to {
  opacity: 0;
  transform: scale(0.08);
}

/* ---------- Séquence d'ouverture : le contenu est lisible en moins d'une seconde ---------- */
.intro .lid {
  animation: lid-open 0.75s cubic-bezier(0.3, 0.1, 0.2, 1) both;
}

.intro .lid-shadow {
  animation: lid-shadow 0.75s cubic-bezier(0.3, 0.1, 0.2, 1) both;
}

.intro .screen-dim {
  animation: screen-on 0.35s ease-out 0.25s both;
}

.intro .intro-window {
  animation: window-open 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) 0.5s both;
}

@keyframes lid-open {
  from {
    transform: rotateX(-90deg);
  }
  to {
    transform: rotateX(0deg);
  }
}

@keyframes lid-shadow {
  from {
    opacity: 0.55;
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

@keyframes window-open {
  from {
    opacity: 0;
    transform: scale(0.1);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
