<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import HeroCardContent from './HeroCardContent.vue'

/**
 * Carte de la hero sur mobile, rangée derrière le téléphone. Elle suit le doigt à tout moment :
 * poussée vers le téléphone, elle passe derrière ; tirée vers le bord, elle ressort. On peut aussi
 * la toucher pour la sortir, et la ranger avec Échap. Chaque carte est indépendante.
 */
const props = defineProps({
  card: { type: String, required: true },
  side: { type: String, required: true }, // 'left' | 'right'
})

const { t } = useI18n()

const out = ref(false)
/** Décalage horizontal pendant le glissement, en px. */
const drag = ref(0)
let startX = null
let startTime = 0
let dragged = false

/** Sens du téléphone, vu depuis la carte. */
const inward = props.side === 'left' ? 1 : -1
/** Distance qui suffit à changer la carte de place, plus courte si le geste est vif. */
const THRESHOLD = 24
const FLICK_THRESHOLD = 10
const FLICK_SPEED = 0.2 // px par ms

/** Distance parcourue vers le téléphone (négative vers le bord de l'écran). */
const travel = computed(() => drag.value * inward)

const onDown = (event) => {
  startX = event.clientX
  startTime = event.timeStamp
  dragged = false
  // Le geste continue même si le doigt ou la souris quitte la carte.
  event.currentTarget.setPointerCapture(event.pointerId)
}

const onMove = (event) => {
  if (startX === null) return
  const distance = (event.clientX - startX) * inward
  if (Math.abs(distance) > 6) dragged = true
  if (dragged) drag.value = Math.max(-44, Math.min(150, distance)) * inward
}

/** Fin du geste, y compris quand le navigateur prend la main pour faire défiler la page. */
const onEnd = (event) => {
  if (startX === null) return
  const speed = Math.abs(travel.value) / Math.max(1, event.timeStamp - startTime)
  const needed = speed > FLICK_SPEED ? FLICK_THRESHOLD : THRESHOLD
  if (travel.value > needed) out.value = false
  else if (travel.value < -needed) out.value = true
  startX = null
  drag.value = 0
}

const onClick = (event) => {
  // Un glissement se termine aussi par un clic : il ne doit pas ressortir la carte.
  if (dragged) dragged = false
  else if (!out.value) out.value = true
  else if (event.detail === 0) out.value = false // clavier : la même touche range la carte
}
</script>

<template>
  <button
    type="button"
    class="hero-card"
    :class="[side, { 'is-out': out, 'is-dragging': drag !== 0, 'is-behind': travel > 0 }]"
    :style="{ '--drag': `${drag}px` }"
    :aria-expanded="out"
    :aria-label="out ? undefined : t('hero.cards.show', { title: t(`hero.cards.${card}.title`) })"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onEnd"
    @pointercancel="onEnd"
    @click="onClick"
    @keydown.esc="out = false"
  >
    <HeroCardContent class="body" :card="card" :play="out" />
    <span aria-hidden="true" class="finger">
      <svg viewBox="0 0 24 24">
        <path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8" />
        <path
          d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"
        />
      </svg>
    </span>
  </button>
</template>

<style scoped>
.hero-card {
  position: absolute;
  z-index: 1;
  width: 152px;
  padding: 14px;
  border: 1px solid var(--color-line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 20px 36px -20px rgb(30 43 33 / 0.4);
  touch-action: pan-y;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transform: translateX(calc(var(--x) + var(--drag))) translateY(var(--y, 0)) rotate(var(--r));
  transition:
    transform 0.55s cubic-bezier(0.3, 1.15, 0.4, 1),
    z-index 0s 0.22s;
}

.is-dragging {
  transition: none;
}

/* Après l'arrivée du téléphone, les cartes sortent de derrière lui, l'une puis l'autre. */
.hero-card {
  animation: peek 0.6s var(--ease-spring) 1.1s backwards;
}

.hero-card.right {
  animation-delay: 1.35s;
}

@keyframes peek {
  from {
    opacity: 0;
    translate: var(--from) 0;
  }
}

/* Rangées : `--x` les pousse derrière le téléphone, une bande dépasse de chaque côté. */
.left {
  --from: 70px;
  --x: 4px;
  --r: -8deg;
  left: 0;
  top: 20%;
}

.right {
  --from: -70px;
  --x: -4px;
  --r: 8deg;
  right: 0;
  top: 46%;
}

.is-out {
  z-index: 3;
}

/* Dès qu'on la pousse vers le téléphone, la carte glisse derrière lui. */
.is-behind {
  z-index: 1;
}

.left.is-out {
  --x: -8px;
  --y: -34px;
  --r: -6deg;
}

.right.is-out {
  --x: 8px;
  --y: 34px;
  --r: 5deg;
}

.body {
  opacity: 0;
  transition: opacity 0.3s 0.12s;
}

.is-out .body {
  opacity: 1;
}

.finger {
  position: absolute;
  bottom: 24px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--color-green);
  transition: opacity 0.2s;
}

.left .finger {
  left: 4px;
}

.right .finger {
  right: 4px;
}

.is-out .finger {
  opacity: 0;
}

/* Onde du doigt : en transform et opacity, sans repeindre. */
.finger::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--color-green);
  animation: pulse 1.8s ease-out infinite;
}

.right .finger::before {
  animation-delay: 0.9s;
}

.finger svg {
  position: relative;
  width: 18px;
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@keyframes pulse {
  from {
    opacity: 0.45;
    transform: scale(1);
  }
  70%,
  to {
    opacity: 0;
    transform: scale(1.8);
  }
}
</style>
