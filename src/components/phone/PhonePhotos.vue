<script setup>
import { nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'

/** L'appli Photos : les sites des clients, en grille puis en grand, à faire défiler au doigt. */
const PHOTOS = [
  ['isaac-alpine', 'isaac-alpine.com'],
  ['amadal', 'amadal.ma'],
  ['santibe', 'santibe.fr'],
  ['soliferme', 'soliferme.fr'],
  ['soraali', 'soraali.com'],
  ['mudaparis', 'mudaparis.com'],
]
const src = (name) => `${import.meta.env.BASE_URL}previews/${name}-mobile.webp`

const { t } = useI18n()
const large = ref(false)
const reel = ref(null)

const show = async (i) => {
  large.value = true
  await nextTick()
  reel.value.scrollLeft = reel.value.clientWidth * i
}
</script>

<template>
  <div class="photos">
    <div class="head">
      <button v-if="large" type="button" class="back" @click="large = false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg
        >{{ t('hero.phone.photos.back') }}
      </button>
      <strong v-else>{{ t('hero.os.projects') }}</strong>
    </div>
    <ul v-if="!large" class="grid">
      <li v-for="([name, host], i) in PHOTOS" :key="name" :style="{ '--i': i }">
        <button type="button" :aria-label="host" @click="show(i)">
          <img :src="src(name)" alt="" />
        </button>
      </li>
    </ul>
    <ul v-else ref="reel" class="reel">
      <li v-for="[name, host] in PHOTOS" :key="name">
        <img :src="src(name)" :alt="t('projects.previewMobile', { site: host })" />
        <a :href="`https://${host}`" target="_blank" rel="noopener noreferrer"
          >{{ host }}<span aria-hidden="true"> ↗</span></a
        >
      </li>
    </ul>
  </div>
</template>

<style scoped>
.photos {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  background: #101211;
  color: #fff;
}

.head {
  display: flex;
  align-items: center;
  height: 40px;
  padding-inline: 5cqw;
  font-size: max(15px, 5.6cqw);
}

.back {
  display: flex;
  align-items: center;
  height: 40px;
  margin-left: -2cqw;
  font-size: max(12px, 4.2cqw);
  font-weight: 600;
}

.back svg {
  width: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.grid {
  display: grid;
  flex: 1;
  grid-template: repeat(3, minmax(0, 1fr)) / 1fr 1fr;
  gap: 1cqw;
  min-height: 0;
  padding-bottom: 12cqw;
}

.grid li {
  overflow: hidden;
  animation: photo 0.4s var(--ease-out) calc(var(--i) * 45ms) backwards;
}

.grid button {
  display: block;
  width: 100%;
  height: 100%;
}

img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

@keyframes photo {
  from {
    opacity: 0;
    transform: scale(0.86);
  }
}

.reel {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.reel li {
  position: relative;
  flex: none;
  width: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

.reel a {
  position: absolute;
  bottom: 15cqw;
  left: 50%;
  padding: 2.6cqw 5cqw;
  border-radius: 999px;
  background: rgb(16 18 17 / 0.88);
  font-size: max(12px, 4cqw);
  font-weight: 700;
  white-space: nowrap;
  translate: -50% 0;
}
</style>
