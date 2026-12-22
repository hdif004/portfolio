<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { formProgress } from '../composables/useLead.js'
import { prefersReducedMotion } from '../motion.js'

/**
 * La scène posée sur le pied de page : une machine prépare un café pendant que le visiteur remplit
 * le formulaire, le laptop arrive et s'ouvre, puis la tasse le rejoint. Jouée une fois (17 s
 * environ), au premier passage à l'écran ; ensuite, seule la fumée bouge.
 *
 * Les styles de base décrivent l'état final. Les départs (`--t`) forment le déroulé : tasse 0,4 s,
 * chauffe 2,6 s, café 6,4 s, laptop 8,5 s, tasse vers le laptop 14,6 s.
 */
const scene = ref(null)
const scripted = ref(false)
const playing = ref(false)

/** Lignes de l'écran : largeur de la clé et de la valeur. Une ligne s'écrit à chaque réponse. */
const ROWS = [
  [26, 58],
  [34, 44],
  [30, 66],
  [22, 38],
  [28, 50],
]

let observer
onMounted(() => {
  if (prefersReducedMotion()) return
  scripted.value = true
  observer = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      if (!isIntersecting) return
      playing.value = true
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
    :class="{ 'is-scripted': scripted, 'is-playing': playing }"
    aria-hidden="true"
  >
    <svg viewBox="0 0 460 300">
      <defs>
        <linearGradient id="cs-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#d9d8d5" />
          <stop offset=".12" stop-color="#fbfbfa" />
          <stop offset=".6" stop-color="#f3f3f1" />
          <stop offset="1" stop-color="#d4d3d0" />
        </linearGradient>
        <linearGradient id="cs-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b9b8b4" />
          <stop offset=".35" stop-color="#d8d7d3" />
          <stop offset="1" stop-color="#e6e5e2" />
        </linearGradient>
        <linearGradient id="cs-coffee" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7a4b2c" />
          <stop offset="1" stop-color="#3f2618" />
        </linearGradient>
        <linearGradient id="cs-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".5" />
          <stop offset=".5" stop-color="#000" stop-opacity="0" />
          <stop offset="1" stop-color="#2b2a22" stop-opacity=".34" />
        </linearGradient>
        <clipPath id="cs-inside">
          <path d="M353 225h46v39a13 13 0 0 1-13 13h-20a13 13 0 0 1-13-13z" />
        </clipPath>
      </defs>

      <!-- Étagère, quand la scène est remontée (écrans peu hauts) -->
      <rect class="shelf" x="-6" y="300" width="466" height="9" rx="4.5" fill="#2f5d3a" />

      <!-- ---------- Machine à café ---------- -->
      <g class="machine">
        <!-- Réservoir de grains -->
        <path
          d="M346 66h72l-9 32h-54z"
          fill="#fff"
          fill-opacity=".7"
          stroke="#d5d4d0"
          stroke-width="1.5"
        />
        <path d="M351 80h62l-5 17h-52z" fill="#5d3b25" />
        <g fill="#7d5335">
          <ellipse
            v-for="(x, i) in [358, 368, 379, 390, 401, 408]"
            :key="x"
            :cx="x"
            :cy="i % 2 ? 80 : 82"
            rx="6"
            ry="4"
            :transform="`rotate(${i % 2 ? 24 : -20} ${x} 81)`"
          />
        </g>
        <rect x="342" y="60" width="80" height="8" rx="4" fill="url(#cs-metal)" />

        <rect x="334" y="150" width="104" height="136" fill="url(#cs-panel)" />
        <rect x="320" y="96" width="126" height="64" rx="16" fill="url(#cs-metal)" />
        <rect x="320" y="96" width="126" height="64" rx="16" fill="url(#cs-shade)" opacity=".5" />
        <!-- Bec -->
        <path d="M358 160h36v7a5 5 0 0 1-5 5h-26a5 5 0 0 1-5-5z" fill="#33362f" />
        <path d="M371 172h10l-1.5 7h-7z" fill="#22241f" />
        <!-- Socle et grille -->
        <rect x="314" y="280" width="138" height="20" rx="7" fill="url(#cs-metal)" />
        <rect x="314" y="280" width="138" height="20" rx="7" fill="url(#cs-shade)" />
        <rect x="336" y="280" width="80" height="3" rx="1.5" fill="#33362f" />

        <!-- Voyant et bouton -->
        <circle cx="342" cy="128" r="8" fill="#e4e3df" />
        <circle cx="342" cy="128" r="4.5" fill="#b9b8b4" />
        <circle class="light-heat" cx="342" cy="128" r="4.5" fill="#f0a13a" />
        <circle class="light-ready" cx="342" cy="128" r="4.5" fill="#3fa05a" />
        <rect class="button" x="360" y="121" width="26" height="14" rx="7" fill="#2f5d3a" />
        <!-- Manomètre -->
        <circle cx="416" cy="128" r="17" fill="#fff" stroke="#c9c8c4" stroke-width="2.5" />
        <path d="M405 135a13 13 0 1 1 22 0" fill="none" stroke="#e3e2de" stroke-width="3" />
        <path
          d="M424.5 118.200a13 13 0 0 1 2.5 16.8"
          fill="none"
          stroke="#e58a5a"
          stroke-width="3"
        />
        <path class="needle" d="M416 129V117.5" stroke="#1e2b21" stroke-width="2.2" />
        <circle cx="416" cy="128" r="2.6" fill="#1e2b21" />
      </g>

      <!-- Vapeur de la machine pendant la chauffe -->
      <g class="puffs">
        <path d="M432 90c-7-9 7-14 0-23s7-12 0-20" />
        <path d="M442 92c-7-9 7-14 0-23s7-12 0-20" />
      </g>

      <!-- ---------- Laptop ---------- -->
      <g class="laptop">
        <path d="M34 276h178l26 13H8z" fill="#eeedeb" />
        <path d="M46 278h154l12 6.500H34z" fill="#3a3d38" />
        <path d="M98 286h50l2 2.500H96z" fill="#dcdbd8" />
        <path d="M8 289h230v3a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="url(#cs-metal)" />
        <path d="M8 289h230v3a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="url(#cs-shade)" />
        <path d="M103 289h40a4 4 0 0 1-4 3.500h-32a4 4 0 0 1-4-3.500z" fill="#b5b4b0" />

        <g class="lid">
          <rect x="33" y="140" width="180" height="137" rx="8" fill="#dddcd9" />
          <rect x="34.5" y="141.5" width="177" height="134" rx="7" fill="#121412" />
          <rect x="40" y="147" width="166" height="121" rx="3" fill="#1d1d20" />
          <g class="display">
            <g class="code" :class="{ 'is-hidden': formProgress > ROWS.length }">
              <path d="M56 163c-4 0-4 2-4 4s-1 3-2.5 3c1.5 0 2.5 1 2.5 3s0 4 4 4" class="brace" />
              <g
                v-for="([key, value], i) in ROWS"
                :key="i"
                class="row"
                :class="{ 'is-written': i < formProgress }"
                :transform="`translate(66 ${167 + i * 17})`"
              >
                <rect :width="key" height="6" rx="3" fill="#8e8e98" />
                <rect :x="key + 8" :width="value" height="6" rx="3" fill="#3a3a40" />
                <rect
                  class="value"
                  :x="key + 8"
                  :width="value"
                  height="6"
                  rx="3"
                  fill="#f2c78a"
                  :style="{ transformOrigin: `${key + 8}px 0` }"
                />
              </g>
              <path d="M56 246c4 0 4 2 4 4s1 3 2.5 3c-1.5 0-2.5 1-2.5 3s0 4-4 4" class="brace" />
            </g>
            <g class="done" :class="{ 'is-shown': formProgress > ROWS.length }">
              <circle cx="123" cy="207" r="30" fill="#2f5d3a" />
              <path d="M110 208l9 9 17-19" />
            </g>
          </g>
        </g>
        <!-- Dessus du capot, visible tant qu'il est fermé -->
        <g class="cover">
          <path d="M34 273h178l26 13H8z" fill="#f7f7f6" />
          <path d="M8 286h230v2.500H8z" fill="#dcdbd8" />
          <text x="123" y="283" text-anchor="middle" font-size="8" font-weight="700" fill="#b9b8b5">
            { }
          </text>
        </g>
      </g>

      <!-- ---------- Tasse en verre ---------- -->
      <g class="cup-out">
        <g class="cup">
          <g class="steam">
            <path d="M362 214c-7-9 7-14 0-23s7-12 0-20" />
            <path d="M376 214c-7-9 7-14 0-23s7-12 0-20" />
            <path d="M390 214c-7-9 7-14 0-23s7-12 0-20" />
          </g>
          <path d="M401 233h4a10 10 0 0 1 0 21h-5" fill="none" stroke="#cfcec9" stroke-width="6" />
          <path d="M401 233h4a10 10 0 0 1 0 21h-5" fill="none" stroke="#fff" stroke-width="3.5" />
          <path
            d="M350 222h52v42a16 16 0 0 1-16 16h-20a16 16 0 0 1-16-16z"
            fill="#fff"
            fill-opacity=".82"
            stroke="#cfcec9"
            stroke-width="1.5"
          />
          <g clip-path="url(#cs-inside)">
            <rect class="stream" x="374.2" y="179" width="3.6" height="100" fill="#5a3722" />
            <g class="coffee">
              <rect x="350" y="233" width="52" height="60" fill="url(#cs-coffee)" />
              <rect x="350" y="233" width="52" height="5" fill="#c99a63" />
            </g>
          </g>
          <path
            d="M356 228v34"
            stroke="#fff"
            stroke-width="3"
            stroke-linecap="round"
            opacity=".45"
          />
          <text x="376" y="264" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">
            {}
          </text>
        </g>
      </g>

      <!-- Le filet, entre le bec et la tasse, puis les dernières gouttes -->
      <rect class="stream" x="374.2" y="179" width="3.6" height="46" fill="#5a3722" />
      <circle class="drop" cx="376" cy="182" r="2.2" fill="#5a3722" />
      <circle class="drop is-last" cx="376" cy="182" r="1.8" fill="#5a3722" />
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

text {
  font-family: var(--font-mono);
}

/* ---------- État final : café servi à côté du laptop ouvert ---------- */
.cup-out {
  transform: translate(-104px, 20px);
}

.needle {
  transform: rotate(48deg);
  transform-origin: 416px 128px;
}

.light-heat,
.puffs path,
.stream,
.drop,
.cover {
  opacity: 0;
}

.puffs path,
.steam path {
  fill: none;
  stroke: #a9a492;
  stroke-width: 3.6;
  stroke-linecap: round;
  stroke-dasharray: 20 60;
  opacity: 0;
  animation: steam 3.6s ease-in-out infinite;
}

.steam path:nth-child(2) {
  animation-delay: 1.2s;
}

.steam path:nth-child(3) {
  animation-delay: 2.4s;
}

@keyframes steam {
  0% {
    opacity: 0;
    stroke-dashoffset: 20;
  }
  35% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    stroke-dashoffset: -46;
  }
}

/* Seulement pendant la chauffe. */
.puffs path {
  animation: none;
}

/* ---------- Écran du laptop : il suit le formulaire ---------- */
.brace {
  fill: none;
  stroke: #8e8e98;
  stroke-width: 2;
  stroke-linecap: round;
}

.value {
  transform: scaleX(0);
  transition: transform 0.7s var(--ease-out);
}

.is-written .value {
  transform: none;
}

.code {
  transition: opacity 0.3s;
}

.code.is-hidden {
  opacity: 0;
}

.done {
  opacity: 0;
  transform: scale(0.5);
  transform-origin: 123px 207px;
  transition:
    opacity 0.3s 0.9s,
    transform 0.6s var(--ease-spring) 0.9s;
}

.done.is-shown {
  opacity: 1;
  transform: none;
}

.done path {
  fill: none;
  stroke: #fff;
  stroke-width: 5.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ---------- Déroulé ---------- */
.is-scripted
  :is(.cup, .cup-out, .machine, .button, .needle, .light-heat, .light-ready, .puffs path),
.is-scripted :is(.stream, .coffee, .drop, .laptop, .lid, .cover, .display, .steam) {
  --n: 1;
  --e: ease-in-out;
  animation-duration: var(--d);
  animation-timing-function: var(--e);
  animation-delay: var(--t);
  animation-iteration-count: var(--n);
  animation-fill-mode: both;
}

.is-scripted:not(.is-playing) :is(g, path, rect, circle) {
  animation-play-state: paused;
}

/* Tasse : elle entre, monte sur la grille, puis repart vers le laptop une fois pleine. */
.is-scripted .cup {
  --d: 2.2s;
  --t: 0.4s;
  animation-name: cup-in;
}

.is-scripted .cup-out {
  --d: 2.4s;
  --t: 14.6s;
  animation-name: cup-leave;
}

@keyframes cup-in {
  0% {
    opacity: 0;
    transform: translate(-300px, 20px);
  }
  15% {
    opacity: 1;
  }
  60% {
    transform: translate(-96px, 20px);
  }
  74% {
    transform: translate(-88px, -7px);
  }
  92% {
    transform: translate(0, -7px);
  }
  100% {
    opacity: 1;
    transform: translate(0, 0);
  }
}

@keyframes cup-leave {
  0% {
    transform: translate(0, 0);
  }
  14% {
    transform: translate(0, -7px);
  }
  68% {
    transform: translate(-100px, -7px);
  }
  100% {
    transform: translate(-104px, 20px);
  }
}

/* Chauffe : bouton, voyant, aiguille, vibrations, vapeur. */
.is-scripted .button {
  --d: 0.35s;
  --t: 2.7s;
  transform-origin: 373px 128px;
  animation-name: press;
}

@keyframes press {
  50% {
    transform: scale(0.8);
  }
}

.is-scripted .light-heat {
  --d: 0.6s;
  --t: 2.9s;
  --n: 6;
  animation-name: blink;
  animation-fill-mode: none;
}

@keyframes blink {
  50% {
    opacity: 1;
  }
}

.is-scripted .light-ready {
  --d: 0.3s;
  --t: 6.5s;
  animation-name: appear;
}

@keyframes appear {
  from {
    opacity: 0;
  }
}

.is-scripted .needle {
  --d: 3.5s;
  --t: 2.9s;
  animation-name: heat;
}

@keyframes heat {
  0% {
    transform: rotate(-112deg);
  }
  55% {
    transform: rotate(-20deg);
  }
  68% {
    transform: rotate(-32deg);
  }
  92% {
    transform: rotate(56deg);
  }
  100% {
    transform: rotate(48deg);
  }
}

.is-scripted .machine {
  --d: 0.13s;
  --t: 3.2s;
  --n: 74;
  animation-name: hum;
}

@keyframes hum {
  25% {
    transform: translate(0.5px, 0);
  }
  75% {
    transform: translate(-0.5px, 0.3px);
  }
}

.is-scripted .puffs path {
  --d: 1.7s;
  --t: 3.8s;
  --n: 2;
  animation-name: steam;
}

.is-scripted .puffs path:nth-child(2) {
  --t: 4.4s;
}

/* Café : le filet descend, la tasse se remplit, deux gouttes pour finir. */
.is-scripted .stream {
  --d: 6.8s;
  --t: 6.6s;
  --e: linear;
  transform-origin: 376px 179px;
  animation-name: pour;
}

@keyframes pour {
  0% {
    opacity: 1;
    transform: scale(1, 0);
  }
  5% {
    transform: scale(1, 1);
  }
  50% {
    transform: scale(1.15, 1);
  }
  95% {
    opacity: 1;
    transform: scale(0.7, 1);
  }
  100% {
    opacity: 0;
    transform: scale(0, 1);
  }
}

.is-scripted .coffee {
  --d: 6.4s;
  --t: 6.95s;
  --e: cubic-bezier(0.35, 0.2, 0.6, 0.95);
  animation-name: fill;
}

@keyframes fill {
  from {
    transform: translateY(46px);
  }
}

.is-scripted .drop {
  --d: 0.5s;
  --t: 13.6s;
  --e: cubic-bezier(0.6, 0, 0.9, 0.6);
  animation-name: drip;
}

.is-scripted .drop.is-last {
  --t: 14.05s;
}

@keyframes drip {
  0% {
    opacity: 0;
    transform: none;
  }
  20%,
  95% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(50px);
  }
}

.is-scripted .steam {
  --d: 0.8s;
  --t: 17s;
  animation-name: appear;
}

/* Laptop : il glisse sur la table, son capot se lève, puis l'écran s'allume. */
.is-scripted .laptop {
  --d: 1.9s;
  --t: 8.5s;
  --e: cubic-bezier(0.2, 0.7, 0.2, 1);
  animation-name: slide;
}

@keyframes slide {
  from {
    opacity: 0;
    transform: translateX(-90px);
  }
  30% {
    opacity: 1;
  }
}

.is-scripted .cover {
  --d: 0.35s;
  --t: 10.9s;
  --e: ease-in;
  transform-origin: 123px 274px;
  animation-name: lift;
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

.is-scripted .lid {
  --d: 1.6s;
  --t: 11.25s;
  --e: cubic-bezier(0.2, 0.75, 0.25, 1);
  transform-origin: 123px 277px;
  animation-name: open;
}

@keyframes open {
  from {
    transform: scaleY(0);
  }
}

.is-scripted .display {
  --d: 0.5s;
  --t: 12.7s;
  animation-name: appear;
}
</style>
