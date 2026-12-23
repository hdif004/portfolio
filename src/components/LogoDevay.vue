<script setup>
import { ref } from 'vue'
import { D_BOTTOM, D_TOP, LETTERS } from '../logo.js'
import { prefersReducedMotion } from '../motion.js'

/** Logo de l'en-tête. `cut()` rejoue la coupe en version courte (survol, focus clavier). */
const SHARDS = [
  { points: '86.8,39.9 77.9,43.7 76.9,39.3', top: true, x: 9, y: -30, r: 190 },
  { points: '80.7,41.2 74.5,43.9 73.8,40.8', x: -4, y: -34, r: -230 },
  { points: '87.5,39.6 82.9,41.6 82.4,39.3', top: true, x: 20, y: -37, r: 260 },
]

const cutting = ref(false)
const cut = () => {
  if (!prefersReducedMotion()) cutting.value = true
}
const onEnd = (event) => {
  if (event.target.classList.contains('bottom')) cutting.value = false
}

defineExpose({ cut })
</script>

<template>
  <svg
    class="logo-svg"
    :class="{ 'is-cutting': cutting }"
    viewBox="0 0 3120 950"
    aria-hidden="true"
    @animationend="onEnd"
  >
    <g transform="translate(-68.571 -68.571) scale(8.571)">
      <path class="top" :d="D_TOP" />
      <path class="bottom" :d="D_BOTTOM" />
      <polygon
        v-for="shard in SHARDS"
        :key="shard.points"
        class="shard"
        :class="{ 'is-green': !shard.top }"
        :points="shard.points"
        :style="{ '--x': `${shard.x}px`, '--y': `${shard.y}px`, '--r': `${shard.r}deg` }"
      />
    </g>
    <g transform="translate(775 -40)">
      <path v-for="(d, letter) in LETTERS" :key="letter" :d="d" />
    </g>
  </svg>
</template>

<style scoped>
.logo-svg {
  overflow: visible;
  fill: #141815;
}

.bottom,
.is-green {
  fill: var(--color-green);
}

.top {
  transform-origin: 46px 60px;
}

.bottom {
  transform-origin: 59px 60px;
}

.shard {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: 50% 50%;
}

.is-cutting .top {
  animation: cut-top 0.75s linear;
}

.is-cutting .bottom {
  animation: cut-bottom 0.75s linear;
}

.is-cutting .shard {
  animation: cut-shard 0.75s linear;
}

/* Les deux moitiés se rejoignent, puis la lame repasse. */
@keyframes cut-top {
  0%,
  38% {
    transform: none;
  }
  45% {
    transform: translate(-4px, -2px) rotate(-2.5deg);
    animation-timing-function: ease-out;
  }
  70%,
  100% {
    transform: none;
  }
}

@keyframes cut-bottom {
  0% {
    transform: none;
    animation-timing-function: ease-in;
  }
  18%,
  38% {
    fill: #141815;
    transform: translate(-13px, -4.4px);
  }
  45% {
    fill: var(--color-green);
    transform: translate(4px, 1px) rotate(3deg);
    animation-timing-function: ease-out;
  }
  70%,
  100% {
    transform: none;
  }
}

@keyframes cut-shard {
  0%,
  38% {
    opacity: 0;
    transform: none;
  }
  39% {
    opacity: 1;
    transform: none;
    animation-timing-function: cubic-bezier(0.1, 0.7, 0.3, 1);
  }
  80% {
    opacity: 1;
    transform: translate(var(--x), var(--y)) rotate(var(--r));
  }
  100% {
    opacity: 0;
    transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(0.3);
  }
}
</style>
