<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { draft } from '../composables/useLead.js'
import { D_BOTTOM, D_TOP } from '../logo.js'
import { prefersReducedMotion } from '../motion.js'

/**
 * Le laptop posé sur le pied de page. Son écran montre un site qui se construit pendant que le
 * visiteur remplit le formulaire : chaque question passée ajoute un morceau, chaque choix change
 * l'allure, et entre les réponses le site continue de se retoucher tout seul.
 */
const RETOUCH_EVERY = 2400
/** Couleur principale, couleur douce, couleur du ciel. */
const PALETTES = [
  ['#2f5d3a', '#dfe9d9', '#b9d3ae'],
  ['#b4532f', '#f6e4da', '#f0c3a5'],
  ['#34508c', '#e0e7f5', '#b4c6ea'],
  ['#7a4a7e', '#f0e3f1', '#dcbbdf'],
]
/** Ce que le curseur retouche tour à tour : cadre affiché et place du curseur. */
const TARGETS = [
  { x: 14, y: 42, w: 144, h: 74, cursor: [124, 98] },
  { x: 164, y: 42, w: 144, h: 74, cursor: [286, 104] },
  { x: 12, y: 122, w: 296, h: 56, cursor: [208, 164] },
]
const CARDS = [0, 1, 2]

const scene = ref(null)
const scripted = ref(false)
const playing = ref(false)
const retouches = ref(0)

const isSent = computed(() => draft.progress > 4)
const isServices = computed(() => draft.need === 'showcase' || draft.need === 'other')
/** Le site prend une autre allure à chaque retouche et à chaque choix. */
const look = computed(() => (isSent.value ? 0 : retouches.value + draft.picks))
const palette = computed(() => PALETTES[look.value % PALETTES.length])
const isFlipped = computed(() => look.value % 2 === 1)
const activeTarget = computed(() => look.value % TARGETS.length)
/** Mise en page inversée : texte et image ont échangé leurs places. */
const target = computed(() => {
  const i = activeTarget.value
  return TARGETS[isFlipped.value && i < 2 ? 1 - i : i]
})
const brand = computed(() => {
  const name = draft.brand.trim()
  return name.length > 14 ? `${name.slice(0, 13)}…` : name
})

let observer
let timer
onMounted(() => {
  if (prefersReducedMotion()) return
  scripted.value = true
  observer = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      clearInterval(timer)
      if (!isIntersecting) return
      playing.value = true
      timer = setInterval(() => {
        if (!isSent.value) retouches.value++
      }, RETOUCH_EVERY)
    },
    { threshold: 0.3 },
  )
  observer.observe(scene.value)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  observer?.disconnect()
})
</script>

<template>
  <div
    ref="scene"
    v-pause-offscreen
    class="scene"
    :class="{ 'is-scripted': scripted, 'is-playing': playing }"
    :style="{ '--main': palette[0], '--soft': palette[1], '--sky': palette[2] }"
    aria-hidden="true"
  >
    <svg viewBox="0 0 460 250">
      <defs>
        <linearGradient id="bs-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#d9d8d5" />
          <stop offset=".12" stop-color="#fbfbfa" />
          <stop offset=".6" stop-color="#f3f3f1" />
          <stop offset="1" stop-color="#d4d3d0" />
        </linearGradient>
        <linearGradient id="bs-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".5" />
          <stop offset=".5" stop-color="#000" stop-opacity="0" />
          <stop offset="1" stop-color="#2b2a22" stop-opacity=".34" />
        </linearGradient>
        <clipPath id="bs-screen"><rect width="320" height="200" rx="4" /></clipPath>
        <clipPath id="bs-photo"><rect width="136" height="66" rx="6" /></clipPath>
      </defs>

      <!-- Étagère, quand la scène est remontée (écrans peu hauts) -->
      <rect class="shelf" x="-6" y="250" width="472" height="9" rx="4.5" fill="#2f5d3a" />

      <g class="laptop">
        <!-- Clavier et socle -->
        <path d="M62 220h336l42 15H20z" fill="#eeedeb" />
        <path d="M82 222h296l20 8H62z" fill="#3a3d38" />
        <path d="M190 231.500h80l3 2.500h-86z" fill="#dcdbd8" />
        <path d="M20 235h420v4a11 11 0 0 1-11 11H31a11 11 0 0 1-11-11z" fill="url(#bs-metal)" />
        <path d="M20 235h420v4a11 11 0 0 1-11 11H31a11 11 0 0 1-11-11z" fill="url(#bs-shade)" />
        <path d="M194 235h72a6 6 0 0 1-6 5h-60a6 6 0 0 1-6-5z" fill="#b5b4b0" />

        <g class="lid">
          <rect x="60" y="2" width="340" height="219" rx="11" fill="#dddcd9" />
          <rect x="62" y="4" width="336" height="216" rx="9.5" fill="#121412" />
          <g class="display" transform="translate(70 12)" clip-path="url(#bs-screen)">
            <rect width="320" height="200" fill="#fff" />

            <!-- Fenêtre du navigateur -->
            <rect width="320" height="15" fill="#ecebe7" />
            <circle v-for="x in [9, 17, 25]" :key="x" :cx="x" cy="7.5" r="2.3" fill="#c9c8c3" />
            <rect x="98" y="3" width="124" height="9" rx="4.5" fill="#fff" />

            <!-- En-tête du site : la marque s'écrit en direct -->
            <circle class="main" cx="20" cy="27" r="5" />
            <text v-if="brand" x="30" y="30.5" font-size="10" font-weight="800">{{ brand }}</text>
            <rect v-else x="30" y="24.5" width="42" height="5" rx="2.5" fill="#1e2b21" />
            <rect
              v-for="x in [188, 214, 240]"
              :key="x"
              :x="x"
              y="25"
              width="18"
              height="4"
              rx="2"
              fill="#c4c9c0"
            />
            <rect class="main" x="270" y="21.5" width="36" height="11" rx="5.5" />

            <!-- Accueil : texte et image échangent leurs places d'une retouche à l'autre -->
            <g class="move" :style="{ transform: `translateX(${isFlipped ? 158 : 0}px)` }">
              <g class="ghost">
                <rect x="18" y="50" width="112" height="9" rx="4.5" />
                <rect x="18" y="64" width="78" height="9" rx="4.5" />
                <rect x="18" y="80" width="98" height="4" rx="2" />
                <rect x="18" y="93" width="44" height="13" rx="6.5" />
              </g>
              <g class="piece" :class="{ 'is-built': draft.progress >= 1 }">
                <rect x="17" y="49" width="126" height="59" fill="#fff" />
                <rect class="ink" x="18" y="50" width="112" height="9" rx="4.5" />
                <rect
                  class="ink move"
                  x="18"
                  y="64"
                  width="100"
                  height="9"
                  rx="4.5"
                  :style="{ transform: `scaleX(${[0.78, 0.55, 1][look % 3]})` }"
                />
                <rect x="18" y="80" width="98" height="4" rx="2" fill="#b3bab1" />
                <rect class="main" x="18" y="93" width="44" height="13" rx="6.5" />
                <rect x="28" y="98" width="24" height="3" rx="1.5" fill="#fff" />
              </g>
            </g>
            <g class="move" :style="{ transform: `translateX(${isFlipped ? -150 : 0}px)` }">
              <rect class="ghost" x="168" y="46" width="136" height="66" rx="6" />
              <g class="piece" :class="{ 'is-built': draft.progress >= 2 }">
                <g transform="translate(168 46)" clip-path="url(#bs-photo)">
                  <rect class="sky" width="136" height="66" />
                  <circle
                    class="move"
                    cx="34"
                    cy="24"
                    r="10"
                    fill="#fff"
                    :style="{
                      transform: `translate(${[0, 62, 34][look % 3]}px, ${[0, -4, 6][look % 3]}px)`,
                    }"
                  />
                  <path class="main" d="M-4 56Q30 26 66 48T140 36V70H-4Z" opacity=".55" />
                  <path class="main" d="M-4 62Q44 44 84 58T140 52V70H-4Z" />
                </g>
              </g>
            </g>

            <!-- Trois cartes : produits, services ou graphiques, selon le projet -->
            <g
              v-for="i in CARDS"
              :key="i"
              class="move"
              :style="{ transform: `translateX(${((i + look) % 3) * 100}px)` }"
            >
              <rect class="ghost" x="16" y="126" width="88" height="48" rx="6" />
              <g
                class="piece"
                :class="{ 'is-built': draft.progress >= 3 }"
                :style="{ transitionDelay: `${i * 110}ms` }"
              >
                <rect x="16" y="126" width="88" height="48" rx="6" fill="#fff" />
                <rect class="soft" x="16" y="126" width="88" height="48" rx="6" />
                <!-- Application interne : des graphiques -->
                <g v-if="draft.need === 'app'">
                  <rect class="ink" x="24" y="133" :width="[34, 26, 40][i]" height="4" rx="2" />
                  <rect
                    v-for="(h, n) in [12, 20, 15, 26, 18]"
                    :key="n"
                    :class="n === i + 1 ? 'main' : 'sky'"
                    :x="24 + n * 15"
                    :y="169 - h"
                    width="10"
                    :height="h"
                    rx="2"
                  />
                </g>
                <g v-else-if="isServices">
                  <circle class="main" cx="31" cy="140" r="7" />
                  <path d="M28 140l2.300 2.300 4-4.300" class="tick" />
                  <rect class="ink" x="24" y="153" :width="[44, 56, 38][i]" height="4" rx="2" />
                  <rect x="24" y="162" width="64" height="3" rx="1.5" fill="#a9b1a7" />
                </g>
                <g v-else>
                  <rect class="sky" x="20" y="130" width="80" height="25" rx="4" />
                  <circle v-if="i === 0" class="main" cx="60" cy="142.5" r="8" />
                  <rect
                    v-else-if="i === 1"
                    class="main"
                    x="53"
                    y="134"
                    width="14"
                    height="17"
                    rx="3"
                  />
                  <path v-else class="main" d="M60 133.500l10 17H50z" />
                  <rect class="ink" x="22" y="160" :width="[34, 26, 38][i]" height="4" rx="2" />
                  <rect class="main" x="80" y="159" width="18" height="9" rx="4.5" />
                </g>
              </g>
            </g>

            <!-- Pied du site -->
            <rect class="ghost" x="0" y="184" width="320" height="16" />
            <g class="piece is-foot" :class="{ 'is-built': draft.progress >= 4 }">
              <rect class="main" x="0" y="184" width="320" height="16" />
              <rect x="16" y="190" width="38" height="4" rx="2" fill="#fff" />
              <rect
                v-for="x in [226, 254, 282]"
                :key="x"
                :x="x"
                y="190.5"
                width="20"
                height="3"
                rx="1.5"
                fill="#fff"
                opacity=".7"
              />
            </g>

            <!-- La retouche en cours -->
            <g class="retouch" :class="{ 'is-off': isSent || !scripted }">
              <rect
                v-for="(frame, i) in TARGETS"
                :key="i"
                class="frame"
                :class="{ 'is-on': frame === target }"
                :x="frame.x"
                :y="frame.y"
                :width="frame.w"
                :height="frame.h"
                rx="4"
              />
              <path
                class="cursor"
                d="M0 0v13l3.400-3 2.300 5 2.400-1.100-2.300-4.900h4.600z"
                :style="{ transform: `translate(${target.cursor[0]}px, ${target.cursor[1]}px)` }"
              />
            </g>

            <!-- Demande envoyée -->
            <g class="done" :class="{ 'is-shown': isSent }">
              <circle cx="160" cy="100" r="34" />
              <path d="M145 101l10.500 10.500 20-22" />
            </g>
          </g>
        </g>

        <!-- Dessus du capot, visible tant qu'il est fermé -->
        <g class="cover">
          <path d="M62 217h336l42 15H20z" fill="#f7f7f6" />
          <path d="M20 232h420v3H20z" fill="#dcdbd8" />
          <g transform="translate(224.8 220.5) scale(0.1 0.08)" fill="#b9b8b5">
            <path :d="D_TOP" />
            <path :d="D_BOTTOM" />
          </g>
        </g>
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

/*
 * Écran large mais peu haut : le bas de la section est hors champ. La scène remonte sous le brief,
 * sur une étagère, pour rester visible pendant qu'on remplit le formulaire.
 */
.shelf {
  display: none;
}

@media (min-width: 1100px) and (max-height: 820px) {
  .scene {
    translate: 0 -196px;
  }

  .shelf {
    display: block;
  }
}

/* ---------- Le site à l'écran ---------- */
text,
.ink {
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
.sky {
  transition: fill 0.6s;
}

/* Emplacements vides, avant que le morceau ne soit construit. */
.ghost {
  fill: #e9e9e4;
}

.move {
  transform-box: fill-box;
  transition: transform 0.9s var(--ease-out);
}

.piece {
  opacity: 0;
  transform: translateY(8px) scale(0.86);
  transform-box: fill-box;
  transform-origin: 50% 50%;
  transition:
    opacity 0.3s,
    transform 0.6s var(--ease-spring);
}

.piece.is-foot {
  transform: translateY(16px);
}

.piece.is-built {
  opacity: 1;
  transform: none;
}

.tick {
  fill: none;
  stroke: #fff;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.retouch {
  transition: opacity 0.3s;
}

.retouch.is-off {
  opacity: 0;
}

.frame {
  fill: none;
  stroke: #1e2b21;
  stroke-width: 1.2;
  stroke-dasharray: 4 3;
  opacity: 0;
  transition: opacity 0.3s;
}

.frame.is-on {
  opacity: 0.55;
  transition-delay: 0.5s;
}

.cursor {
  fill: #1e2b21;
  stroke: #fff;
  stroke-width: 1.2;
  stroke-linejoin: round;
  transition: transform 0.8s cubic-bezier(0.5, 0, 0.2, 1);
}

.done {
  opacity: 0;
  transform: scale(0.5);
  transform-origin: 160px 100px;
  transition:
    opacity 0.3s 0.9s,
    transform 0.6s var(--ease-spring) 0.9s;
}

.done.is-shown {
  opacity: 1;
  transform: none;
}

.done circle {
  fill: var(--color-green);
  stroke: #fff;
  stroke-width: 5;
}

.done path {
  fill: none;
  stroke: #fff;
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ---------- Arrivée : le laptop glisse, son capot se lève, l'écran s'allume ---------- */
.cover {
  opacity: 0;
}

.is-scripted :is(.laptop, .cover, .lid) {
  animation: slide 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.1s both;
}

.is-scripted:not(.is-playing) :is(.laptop, .cover, .lid) {
  animation-play-state: paused;
}

.is-scripted .cover {
  transform-origin: 230px 218px;
  animation: lift 0.3s ease-in 1.2s both;
}

.is-scripted .lid {
  transform-origin: 230px 221px;
  animation: open 1.1s cubic-bezier(0.2, 0.75, 0.25, 1) 1.5s both;
}

@keyframes slide {
  from {
    opacity: 0;
    transform: translateX(-90px);
  }
  40% {
    opacity: 1;
  }
}

@keyframes lift {
  0% {
    opacity: 1;
    transform: none;
  }
  99% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: scaleY(0);
  }
}

@keyframes open {
  from {
    transform: scaleY(0);
  }
}
</style>
