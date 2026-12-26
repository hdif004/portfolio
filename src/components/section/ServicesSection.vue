<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { prefersReducedMotion } from '../../motion.js'
import { LANDING_BY_SERVICE, landingPath } from '../../landing.js'
import { navigateTo } from '../../navigation.js'

const { t, tm, rt, locale } = useI18n()

const SERVICES = [
  { id: 'store', example: 'Soliferme' },
  { id: 'migration', example: 'Mudaparis' },
  { id: 'sales', example: 'Sàntibé' },
  { id: 'showcase', example: 'Isaac Alpine, Amadal' },
  { id: 'app' },
  { id: 'support', example: 'Soraali' },
]

const TOOLS =
  'Shopify, Liquid, JavaScript, WordPress, WooCommerce, Vue.js, Nuxt, React, Tailwind CSS, PHP, Git.'

/** Toujours un service ouvert, et un seul. */
const openId = ref('store')
const list = ref(null)
const tools = ref(null)
const glide = ref(null)
/** Tant que le script n'a pas pris la main, le service ouvert est vert par lui-même. */
const ready = ref(false)

/*
 * Un seul fond vert, partagé : il couvre toute la liste et `clip-path` n'en montre que la place du
 * service ouvert. Quand on change de service, il glisse de l'un à l'autre, les autres blocs lui
 * font de la place, puis le contenu arrive en cascade. Aucune animation de mise en page.
 */
const clipOf = ({ top, height }) =>
  `inset(${top}px 0px ${list.value.offsetHeight - top - height}px 0px round 20px)`

const openItem = () => list.value.children[SERVICES.findIndex(({ id }) => id === openId.value)]
const boxOf = (item) => ({ top: item.offsetTop, height: item.offsetHeight })

/** Pose le fond sans animation (montage, redimensionnement). */
const placeGlide = () => {
  const box = boxOf(openItem())
  glide.value.style.clipPath = clipOf(box)
  glide.value.style.transformOrigin = `50% ${box.top + box.height / 2}px`
}

let observer
onMounted(() => {
  // Appelé une première fois dès que la section est mise en page.
  observer = new ResizeObserver(() => {
    placeGlide()
    ready.value = true
  })
  observer.observe(list.value)
})
onBeforeUnmount(() => observer?.disconnect())

/** Position visible d'un bloc, même au milieu d'une animation. */
const currentTop = (el) =>
  el.offsetTop + (parseFloat(getComputedStyle(el).translate.split(' ')[1]) || 0)

const pick = async (id) => {
  if (id === openId.value) return
  const moving = [...list.value.children, tools.value]
  const before = moving.map(currentTop)
  const [clipTop, , clipBottom] =
    getComputedStyle(glide.value).clipPath.match(/-?[\d.]+(?=px)/g) ?? []
  const from = {
    top: Number(clipTop),
    height: list.value.offsetHeight - clipTop - (clipBottom ?? clipTop),
  }

  openId.value = id
  await nextTick()
  placeGlide()

  const opened = openItem()
  const reduced = prefersReducedMotion()
  // Sur mobile, le service qui se referme plus haut peut faire sortir le nouveau de l'écran.
  if (opened.getBoundingClientRect().top < 12) {
    opened.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }
  if (reduced) return

  const timing = { duration: 620, easing: 'cubic-bezier(0.3, 1.18, 0.4, 1)' }
  moving.forEach((el, i) => {
    el.getAnimations().forEach((animation) => animation.cancel())
    const delta = before[i] - el.offsetTop
    if (delta) el.animate([{ translate: `0 ${delta}px` }, { translate: '0 0' }], timing)
  })
  glide.value.getAnimations().forEach((animation) => animation.cancel())
  glide.value.animate([{ clipPath: clipOf(from) }, { clipPath: clipOf(boxOf(opened)) }], timing)
}
</script>

<template>
  <section id="services" class="section bg-sand">
    <div class="wrap">
      <div class="layout">
        <div v-reveal>
          <p class="eyebrow">{{ t('services.eyebrow') }}</p>
          <h2 class="title">{{ t('services.title') }}</h2>
          <p class="intro">{{ t('services.intro') }}</p>
          <a class="btn btn-primary start" href="#contact" @click.prevent="navigateTo('contact')">{{
            t('nav.start')
          }}</a>
        </div>

        <div v-reveal="{ from: 'up', delay: 120 }" class="stack" :class="{ 'is-ready': ready }">
          <div class="glide-shadow" aria-hidden="true"><div ref="glide" class="glide"></div></div>
          <ul ref="list" class="list">
            <li v-for="{ id, example } in SERVICES" :key="id" :class="{ 'is-open': id === openId }">
              <div class="card service">
                <h3>
                  <button
                    type="button"
                    :aria-expanded="id === openId"
                    :aria-disabled="id === openId"
                    :aria-controls="`service-${id}`"
                    @click="pick(id)"
                  >
                    <span class="label">{{ t(`services.items.${id}.title`) }}</span>
                    <span class="arrow" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" /></svg>
                    </span>
                  </button>
                </h3>
                <div v-show="id === openId" :id="`service-${id}`" class="panel">
                  <ul class="tags">
                    <li v-for="tag in tm(`services.items.${id}.tags`)" :key="rt(tag)">
                      {{ rt(tag) }}
                    </li>
                  </ul>
                  <p class="text">{{ t(`services.items.${id}.text`) }}</p>
                  <div class="foot">
                    <a
                      class="btn btn-light"
                      href="#contact"
                      @click.prevent="navigateTo('contact')"
                      >{{ t('services.talk') }}</a
                    >
                    <!-- Les pages de service n'existent qu'en français. -->
                    <a
                      v-if="locale === 'fr' && LANDING_BY_SERVICE[id]"
                      class="page-link text-link"
                      :href="landingPath(LANDING_BY_SERVICE[id])"
                      >{{ LANDING_BY_SERVICE[id].nav }}</a
                    >
                    <p v-if="example">{{ t('services.example', { name: example }) }}</p>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <p ref="tools" class="tools">
        <strong>{{ t('services.toolsLabel') }}</strong> {{ TOOLS }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.layout {
  display: grid;
  gap: 24px;
}

.intro {
  margin-top: 12px;
  color: var(--color-ink-soft);
  font-size: 15px;
  line-height: 1.6;
}

.start {
  display: none;
  margin-top: 28px;
}

.list {
  display: grid;
  gap: 10px;
}

.list > li {
  scroll-margin-top: 16px;
}

.stack,
.list {
  position: relative;
}

.is-open {
  transform: rotate(-0.6deg);
}

/* Ordre : services fermés, fond vert qui glisse, puis texte du service ouvert. */
.glide-shadow {
  position: absolute;
  inset: 0;
  z-index: 1;
  filter: drop-shadow(0 16px 14px rgb(30 43 33 / 0.24));
  pointer-events: none;
}

.glide {
  height: 100%;
  background: var(--color-green);
  clip-path: inset(0 0 100% 0);
  transform: rotate(-0.6deg);
  transition: transform-origin 0.6s;
}

.is-open {
  position: relative;
  z-index: 2;
}

.service {
  transition: border-color 0.25s;
}

.service h3 {
  transition: color 0.25s 0.05s;
}

.is-open .service {
  border-color: transparent;
  background: var(--color-green);
  color: #fff;
}

.is-ready .is-open .service {
  background: none;
}

@media (hover: hover) {
  li:not(.is-open) > .service:hover {
    border-color: var(--color-green);
  }

  .service:hover .label {
    transform: translateX(6px);
  }

  .is-open .service:hover .label {
    transform: none;
  }

  .service:hover .arrow {
    background: var(--color-green);
    transform: rotate(45deg);
  }

  .service:hover .arrow svg {
    stroke: #fff;
  }
}

.label {
  transition: transform 0.35s var(--ease-spring);
}

/* Le contenu arrive en cascade, une fois le fond vert en place. */
.is-ready .panel .tags li,
.is-ready .panel .text,
.is-ready .panel .foot {
  animation: content-in 0.5s var(--ease-spring) var(--d, 0.2s) backwards;
}

.tags li:nth-child(2) {
  --d: 0.26s;
}

.tags li:nth-child(3) {
  --d: 0.32s;
}

.panel .text {
  --d: 0.3s;
}

.panel .foot {
  --d: 0.38s;
}

@keyframes content-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

h3 button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 62px;
  padding: 12px 20px;
  border-radius: var(--radius-card);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.25;
  text-align: left;
}

.is-open h3 button {
  padding-block: 20px 0;
  min-height: 0;
  cursor: default;
  font-size: 20px;
}

.is-open button:focus-visible,
.is-open a:focus-visible {
  outline-color: #fff;
  outline-offset: 2px;
}

.arrow {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-green-mist);
  transition:
    background-color 0.25s,
    transform 0.35s var(--ease-spring);
}

.is-open .arrow {
  display: none;
}

.arrow svg {
  width: 16px;
  fill: none;
  stroke: var(--color-green);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.panel {
  padding: 14px 20px 24px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tags li {
  padding: 6px 13px;
  border-radius: 999px;
  background: rgb(255 255 255 / 0.16);
  font-size: 13px;
  font-weight: 600;
}

.text {
  max-width: 560px;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
}

.foot {
  display: grid;
  gap: 12px;
  margin-top: 20px;
  font-size: 14px;
}

.page-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
}

.tools {
  margin-top: 28px;
  color: var(--color-ink-soft);
  font-size: 14px;
  line-height: 1.7;
}

.tools strong {
  color: var(--color-green);
}

@media (min-width: 640px) {
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 24px;
  }
}

@media (min-width: 768px) {
  .list {
    gap: 12px;
  }

  .intro {
    max-width: 520px;
    font-size: 16px;
  }

  h3 button {
    padding-inline: 28px;
    font-size: 19px;
  }

  .is-open h3 button {
    padding-top: 26px;
    font-size: 22px;
  }

  .panel {
    padding: 16px 28px 30px;
  }

  .text {
    font-size: 16px;
  }

  .tools {
    margin-top: 44px;
    padding-top: 22px;
    border-top: 1px solid #dedacd;
    font-size: 15px;
  }
}

@media (min-width: 1000px) {
  .layout {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.95fr);
    gap: 56px;
  }

  .start {
    display: inline-flex;
  }
}
</style>
