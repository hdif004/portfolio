<script setup>
/**
 * Fond d'écran du téléphone, animé : des dunes qui avancent lentement, un soleil qui respire et, la
 * nuit, une lune, des étoiles et parfois une étoile filante. Chaque plan est un calque séparé :
 * seuls `transform` et `opacity` bougent. Même palette que le fond de l'ordinateur.
 */
defineProps({ night: { type: Boolean, default: false } })

/** Position (en %), taille et décalage de scintillement. */
const STARS = [
  [12, 9, 1.1, 0],
  [27, 19, 0.7, 1.2],
  [41, 7, 0.8, 2.1],
  [58, 15, 1.2, 0.6],
  [73, 8, 0.8, 1.7],
  [88, 18, 1, 2.6],
  [8, 33, 0.8, 1.9],
  [34, 36, 1, 0.3],
  [66, 31, 0.7, 2.3],
  [92, 40, 0.9, 1],
  [20, 50, 0.7, 2.8],
  [50, 47, 0.9, 1.5],
  [80, 53, 0.8, 0.9],
]
/** Deux périodes identiques côte à côte : la boucle est invisible. */
const DUNES = [
  {
    id: 'dune-back',
    d: 'M0 14C12 4 24 3 36 10s24 14 38 8 18-12 26-4C112 4 124 3 136 10s24 14 38 8 18-12 26-4V60H0Z',
  },
  { id: 'dune-mid', d: 'M0 16C18 22 28 4 48 6s30 20 52 10C118 22 128 4 148 6s30 20 52 10V60H0Z' },
  { id: 'dune-front', d: 'M0 12C20 2 40 8 58 14s28 6 42-2C120 2 140 8 158 14s28 6 42-2V60H0Z' },
]
</script>

<template>
  <div class="paper" :class="{ 'is-night': night }" aria-hidden="true">
    <div class="sky day"></div>
    <div class="sky dark"></div>
    <div class="stars">
      <span
        v-for="[x, y, size, delay] in STARS"
        :key="x"
        :style="{ left: `${x}%`, top: `${y}%`, width: `${size}cqw`, animationDelay: `-${delay}s` }"
      ></span>
      <i class="shooting"></i>
    </div>
    <div class="orbit sun"><span class="halo"></span><span class="disc"></span></div>
    <div class="orbit moon"><span class="disc"></span></div>
    <div v-for="dune in DUNES" :key="dune.id" class="dune" :class="dune.id">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none"><path :d="dune.d" /></svg>
    </div>
    <div class="veil"></div>
  </div>
</template>

<style scoped>
.paper,
.sky,
.stars,
.veil {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.paper {
  pointer-events: none;
}

.day {
  background: linear-gradient(#2b3a68, #5a6299 34%, #a981a8 56%, #efb09a 74%, #f8d5b0);
}

.dark {
  background: linear-gradient(#060a1c, #131b3f 45%, #2f3468 72%, #56487f);
}

.dark,
.stars,
.veil {
  opacity: 0;
  transition: opacity 1.4s ease;
}

.is-night .dark,
.is-night .stars {
  opacity: 1;
}

/* Les dunes s'assombrissent sans repeindre leurs couleurs. */
.veil {
  background: linear-gradient(transparent 55%, rgb(8 12 34 / 0.75));
}

.is-night .veil {
  opacity: 1;
}

/* ---------- Ciel ---------- */
.stars span {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff;
  animation: twinkle 3.4s ease-in-out infinite;
}

@keyframes twinkle {
  50% {
    opacity: 0.2;
    transform: scale(0.6);
  }
}

.shooting {
  position: absolute;
  top: 24%;
  left: 96%;
  width: 26cqw;
  height: 0.6cqw;
  border-radius: 9px;
  background: linear-gradient(90deg, #fff, transparent);
  opacity: 0;
  rotate: -24deg;
  animation: shoot 9s linear 2s infinite;
}

@keyframes shoot {
  0% {
    opacity: 0;
    transform: none;
  }
  1.5% {
    opacity: 1;
  }
  8%,
  to {
    opacity: 0;
    transform: translateX(-120cqw);
  }
}

.orbit {
  position: absolute;
  left: 50%;
  transition:
    transform 1.6s cubic-bezier(0.45, 0, 0.2, 1),
    opacity 0.9s ease;
}

.orbit span {
  position: absolute;
  border-radius: 50%;
  translate: -50% -50%;
}

.sun {
  top: 68%;
}

.sun .disc {
  width: 26cqw;
  height: 26cqw;
  background: radial-gradient(circle at 40% 35%, #fff8e8, #ffdcae);
}

.sun .halo {
  width: 120cqw;
  height: 120cqw;
  background: radial-gradient(
    circle,
    rgb(255 236 205 / 0.75),
    rgb(255 214 176 / 0.3) 35%,
    transparent 68%
  );
  animation: breathe 7s ease-in-out infinite;
}

@keyframes breathe {
  50% {
    opacity: 0.7;
    transform: scale(1.14);
  }
}

.is-night .sun {
  opacity: 0;
  transform: translateY(60cqw);
}

.moon {
  top: 64%;
  opacity: 0;
  transform: translate(26cqw, 60cqw);
}

.is-night .moon {
  opacity: 1;
  transform: translate(26cqw, 0);
}

.moon .disc {
  width: 17cqw;
  height: 17cqw;
  background:
    radial-gradient(circle at 34% 38%, #cfd3ea 0 11%, transparent 12%),
    radial-gradient(circle at 62% 62%, #cfd3ea 0 15%, transparent 16%),
    radial-gradient(circle at 66% 28%, #d6daee 0 7%, transparent 8%), #eef0fb;
  box-shadow: 0 0 14cqw rgb(214 220 255 / 0.45);
}

/* ---------- Dunes ---------- */
.dune {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 200%;
  animation: drift linear infinite;
}

.dune svg {
  display: block;
  width: 100%;
  height: 100%;
}

@keyframes drift {
  to {
    transform: translateX(-50%);
  }
}

.dune-back {
  height: 34%;
  fill: #b07f9b;
  animation-duration: 70s;
}

.dune-mid {
  height: 27%;
  fill: #6a5a93;
  animation-duration: 46s;
  animation-direction: reverse;
}

.dune-front {
  height: 19%;
  fill: #2c3565;
  animation-duration: 32s;
}
</style>
