<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ProfileJson from './ProfileJson.vue'
import OsIcon from './OsIcon.vue'
import OsWallpaper from './OsWallpaper.vue'
import BatteryIcon from './BatteryIcon.vue'
import { useBattery } from '../composables/useBattery.js'
import { navigateTo } from '../navigation.js'

/**
 * Hero mobile : un téléphone avec un écran d'accueil dans l'esprit du bureau de l'ordinateur.
 * `off` : écran éteint (scroll ou navigation).
 */
const props = defineProps({
  off: { type: Boolean, default: false },
})

const { t, locale } = useI18n()
const { level: batteryLevel, charging: batteryCharging } = useBattery()

const GITHUB_URL = 'https://github.com/hdif004'
const MAIL_URL = 'mailto:hudayfa.k.pro@gmail.com'
const cvUrl = `${import.meta.env.BASE_URL}CV.pdf`

/* ---------- Horloge (posée côté client pour garder l'hydratation identique) ---------- */

const now = ref(null)
let clockTimer

const clockTime = computed(() =>
  now.value
    ? now.value.toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit' })
    : '',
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

/** Appli ouverte en plein écran : 'json', 'cv' ou null (écran d'accueil). */
const app = ref('json')

const openApp = (id) => {
  endIntro()
  app.value = id
}

/**
 * Bulle « Touchez ici pour revenir à l'accueil » au-dessus de la barre d'accueil. Sur un vrai
 * téléphone on glisserait vers le haut, mais ici ce geste fait défiler la page : on montre où
 * toucher, jusqu'à ce que le visiteur l'ait fait une fois.
 */
const homeHintDone = ref(false)
const showHomeHint = computed(
  () => !intro.value && !props.off && app.value !== null && !homeHintDone.value,
)

const goHome = () => {
  endIntro()
  homeHintDone.value = true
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

watch(
  () => props.off,
  (off) => {
    clearTimeout(unlockTimer)
    if (off) {
      endIntro()
      locked.value = true
    } else {
      unlockTimer = setTimeout(() => (locked.value = false), 800)
    }
  },
)

onMounted(() => {
  now.value = new Date()
  clockTimer = setInterval(() => (now.value = new Date()), 15000)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) endIntro()
  else introTimer = setTimeout(endIntro, 1050)
})

onBeforeUnmount(() => {
  clearInterval(clockTimer)
  clearTimeout(introTimer)
  clearTimeout(unlockTimer)
})
</script>

<template>
  <div class="phone-scene" :class="{ intro, 'is-off': off, 'is-locked': locked }">
    <div class="phone">
      <!-- Boutons latéraux -->
      <span aria-hidden="true" class="side-btn side-btn-action"></span>
      <span aria-hidden="true" class="side-btn side-btn-vol-up"></span>
      <span aria-hidden="true" class="side-btn side-btn-vol-down"></span>
      <span aria-hidden="true" class="side-btn side-btn-power"></span>

      <div class="screen os-theme" role="region" :aria-label="t('hero.os.desktop')">
        <OsWallpaper />

        <!-- Barre d'état -->
        <div aria-hidden="true" class="status-bar absolute inset-x-0 top-0 z-30 items-center">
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

        <!-- Écran d'accueil -->
        <div class="home absolute inset-0 flex flex-col">
          <ul class="app-grid">
            <li>
              <button type="button" class="app-icon" @click="openApp('json')">
                <OsIcon class="app-tile" name="json" />
                <span class="app-label">hudayfa.json</span>
              </button>
            </li>
            <li>
              <button type="button" class="app-icon" @click="openApp('cv')">
                <OsIcon class="app-tile" name="cv" />
                <span class="app-label">CV.pdf</span>
              </button>
            </li>
            <li>
              <button type="button" class="app-icon" @click="openSection('projects')">
                <OsIcon class="app-tile" name="projects" />
                <span class="app-label">{{ t('hero.os.projects') }}</span>
              </button>
            </li>
            <li>
              <a
                :href="GITHUB_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="app-icon"
                @click="endIntro"
              >
                <OsIcon class="app-tile" name="github" />
                <span class="app-label">GitHub</span>
              </a>
            </li>
          </ul>

          <!-- Dock -->
          <div class="dock">
            <a :href="MAIL_URL" class="app-icon" :aria-label="t('hero.os.mail')" @click="endIntro">
              <OsIcon class="app-tile" name="mail" />
            </a>
            <button
              type="button"
              class="app-icon"
              :aria-label="t('hero.os.contact')"
              @click="openSection('contact')"
            >
              <OsIcon class="app-tile" name="contact" />
            </button>
            <button
              type="button"
              class="app-icon"
              aria-label="hudayfa.json"
              @click="openApp('json')"
            >
              <OsIcon class="app-tile" name="json" />
            </button>
          </div>
        </div>

        <!-- Écran de verrouillage -->
        <div aria-hidden="true" class="lock-screen absolute inset-0 flex flex-col items-center">
          <OsWallpaper />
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

        <!-- Toucher simulé pendant l'intro -->
        <span aria-hidden="true" class="tap"></span>

        <!-- Applis plein écran -->
        <Transition name="app">
          <div
            v-if="app"
            :key="app"
            class="app-view absolute inset-0 z-20 flex flex-col bg-code"
            role="dialog"
            :aria-label="app === 'json' ? 'hudayfa.json' : 'CV.pdf'"
          >
            <!-- Barre d'outils façon appli Notes (décorative) -->
            <div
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
              v-else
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
          :class="{ 'is-hinted': showHomeHint }"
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
  width: clamp(210px, min(64vw, calc((100svh - 292px) / 2.12)), 280px);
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

.screen {
  position: relative;
  aspect-ratio: 9 / 19.5;
  overflow: hidden;
  border-radius: 12.9cqw;
  background: #000;
  color: #fff;
  --status-h: 13cqw;
  /* Centre de l'icône hudayfa.json, pour le toucher simulé et l'ouverture de l'appli. */
  --tap-x: 15%;
  --tap-y: 12%;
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

/* ---------- Écran d'accueil ---------- */
.home {
  padding: calc(var(--status-h) + 4cqw) 4cqw 5cqw;
}

.app-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4cqw 2cqw;
}

.app-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5cqw;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.app-tile {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16cqw;
  height: 16cqw;
  border-radius: 4.2cqw;
  font-size: 5cqw;
  box-shadow: 0 1cqw 2.5cqw rgb(0 0 0 / 0.25);
  transition: transform 0.15s ease;
}

.app-icon:active .app-tile {
  transform: scale(0.9);
}

.app-icon:focus-visible {
  outline: 2px solid #f9f9f7;
  outline-offset: 1cqw;
  border-radius: 4.2cqw;
}

.tile-svg {
  width: 9.5cqw;
}

.app-label {
  max-width: 24cqw;
  overflow: hidden;
  font-size: max(9.5px, 3.3cqw);
  letter-spacing: -0.03em;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
}

.dock {
  display: flex;
  justify-content: space-around;
  margin-top: auto;
  padding: 3cqw 4cqw;
  border-radius: 9cqw;
  background: rgb(255 255 255 / 0.18);
  backdrop-filter: blur(10px);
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

.app-enter-active,
.app-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.app-enter-from,
.app-leave-to {
  opacity: 0;
  transform: scale(0.9);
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
  text-transform: capitalize;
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
.tap {
  position: absolute;
  z-index: 25;
  left: calc(var(--tap-x) - 7cqw);
  top: calc(var(--tap-y) - 7cqw);
  width: 14cqw;
  height: 14cqw;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.55);
  opacity: 0;
  pointer-events: none;
}

.intro .phone {
  animation: phone-in 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.intro .screen-off {
  animation: screen-on 0.25s ease-out 0.1s both;
}

/* Écran de verrouillage → déverrouillage (0,4 s) → accueil → toucher → appli. */
.intro .lock-screen {
  animation: unlock 0.3s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both;
}

.intro .status-time {
  animation: fade-in 0.2s ease 0.6s both;
}

.intro .app-grid li,
.intro .dock {
  animation: pop 0.35s cubic-bezier(0.3, 1.4, 0.6, 1) both;
}

.intro .app-grid li:nth-child(1) {
  animation-delay: 0.45s;
}

.intro .app-grid li:nth-child(2) {
  animation-delay: 0.48s;
}

.intro .app-grid li:nth-child(3) {
  animation-delay: 0.51s;
}

.intro .app-grid li:nth-child(4) {
  animation-delay: 0.54s;
}

.intro .dock {
  animation-delay: 0.54s;
}

/* Le toucher tombe sur hudayfa.json, première icône de la grille. */
.intro .tap {
  animation: tap 0.35s ease-out 0.5s both;
}

.intro .app-view {
  transform-origin: var(--tap-x) var(--tap-y);
  animation: app-open 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) 0.62s both;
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

@keyframes tap {
  0% {
    opacity: 0;
    transform: scale(0.4);
  }
  30% {
    opacity: 0.9;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.4);
  }
}

@keyframes app-open {
  from {
    opacity: 0;
    transform: scale(0.15);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .intro .phone,
  .intro .screen-off,
  .intro .lock-screen,
  .intro .status-time,
  .intro .app-grid li,
  .intro .dock,
  .intro .tap,
  .intro .app-view,
  .home-hint,
  .home-indicator.is-hinted span {
    animation: none !important;
  }
}
</style>
