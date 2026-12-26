<script setup>
import { ref } from 'vue'
import { usePlayOnView } from '../../composables/usePlayOnView.js'

/** Un vrai site livré, qui passe de l'ordinateur au téléphone. */
const MODES = [
  { id: 'desktop', label: 'Ordinateur' },
  { id: 'mobile', label: 'Téléphone' },
]
const root = ref(null)
const mode = ref('desktop')

const { stop } = usePlayOnView(
  root,
  (after) => {
    after(1500, () => (mode.value = 'mobile'))
    after(3600, () => (mode.value = 'desktop'))
  },
  () => {},
)
</script>

<template>
  <div ref="root" class="scene">
    <div class="room">
      <div class="device" :class="`is-${mode}`">
        <div class="bar" aria-hidden="true">
          <span class="dots"><span></span><span></span><span></span></span>
          <span>isaac-alpine.com</span>
        </div>
        <div class="screen">
          <img
            class="desktop"
            src="/previews/isaac-alpine-desktop.webp"
            srcset="
              /previews/isaac-alpine-desktop-720.webp  720w,
              /previews/isaac-alpine-desktop.webp     1200w
            "
            sizes="(min-width: 900px) 580px, 90vw"
            alt="Le site Isaac Alpine sur ordinateur"
            width="1200"
            height="750"
            :aria-hidden="mode !== 'desktop'"
          />
          <img
            class="mobile"
            src="/previews/isaac-alpine-mobile.webp"
            alt="Le site Isaac Alpine sur téléphone"
            width="390"
            height="844"
            :aria-hidden="mode !== 'mobile'"
          />
        </div>
      </div>
    </div>

    <fieldset class="modes" :style="{ '--i': MODES.findIndex(({ id }) => id === mode) }">
      <legend class="sr-only">Voir le site sur</legend>
      <span aria-hidden="true" class="pill"></span>
      <label v-for="{ id, label } in MODES" :key="id">
        <input
          v-model="mode"
          type="radio"
          name="device"
          :value="id"
          class="sr-only"
          @change="stop"
        />
        <span>{{ label }}</span>
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.scene {
  container-type: inline-size;
}

.room {
  display: grid;
  place-items: center;
  height: min(76cqw, 440px);
  min-height: 330px;
}

/* La fenêtre se resserre et devient un téléphone. */
.device {
  --h: min(70cqw, 420px);
  display: flex;
  flex-direction: column;
  width: 100cqw;
  height: var(--h);
  overflow: hidden;
  border: 1px solid #dedacd;
  border-radius: 20px;
  background: #fff;
  box-shadow: var(--shadow-deep);
  transform: rotate(-1.4deg);
  transition:
    width 0.8s var(--ease-spring),
    height 0.8s var(--ease-spring),
    border-width 0.4s,
    border-color 0.4s,
    border-radius 0.6s,
    transform 0.8s var(--ease-spring);
}

.is-mobile {
  width: 200px;
  height: 100%;
  border: 7px solid #121412;
  border-radius: 32px;
  transform: rotate(3deg);
}

.bar {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  height: 38px;
  border-bottom: 1px solid var(--color-line);
  background: #f7f5ef;
  color: var(--color-ink-soft);
  font-size: 13px;
  font-weight: 600;
  transition: margin-top 0.6s var(--ease-out);
}

.is-mobile .bar {
  margin-top: -38px;
}

.dots {
  position: absolute;
  left: 16px;
  display: flex;
  gap: 7px;
}

.dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #cfcbbe;
}

.screen {
  position: relative;
  flex: 1;
}

.screen img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: opacity 0.35s 0.1s;
}

.is-desktop .mobile,
.is-mobile .desktop {
  opacity: 0;
}

.modes {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 280px;
  margin: 22px auto 0;
  padding: 5px;
  border-radius: 999px;
  background: var(--color-green-pale);
}

.pill {
  position: absolute;
  inset: 5px auto 5px 5px;
  width: calc((100% - 10px) / 2);
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 6px 14px -8px rgb(30 43 33 / 0.5);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 0.45s var(--ease-spring);
}

.modes label {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 44px;
  border-radius: 999px;
  color: var(--color-ink-soft);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}

.modes label:hover,
.modes label:has(:checked) {
  color: var(--color-green);
}

.modes label:has(:focus-visible) {
  outline: 2px solid var(--color-green);
  outline-offset: 2px;
}
</style>
