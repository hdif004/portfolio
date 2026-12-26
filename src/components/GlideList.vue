<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersReducedMotion } from '../motion.js'

/** Liste de blocs dont un seul est ouvert, sur un fond vert qui glisse de l'un à l'autre. */
const props = defineProps({
  /** `{ id, title }` ; le contenu ouvert vient du slot, qui reçoit `item`. */
  items: { type: Array, required: true },
  /** Préfixe des identifiants des panneaux. */
  name: { type: String, required: true },
  /** Élément sous la liste, à déplacer en même temps que les blocs. */
  follow: { type: Object, default: null },
})

/** Toujours un bloc ouvert, et un seul. */
const openId = ref(props.items[0].id)
const list = ref(null)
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

const openItem = () => list.value.children[props.items.findIndex(({ id }) => id === openId.value)]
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
  const moving = [...list.value.children, props.follow].filter(Boolean)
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
  <div class="stack" :class="{ 'is-ready': ready }">
    <div class="glide-shadow" aria-hidden="true"><div ref="glide" class="glide"></div></div>
    <ul ref="list" class="list">
      <li v-for="item in items" :key="item.id" :class="{ 'is-open': item.id === openId }">
        <div class="card service">
          <h3>
            <button
              type="button"
              :aria-expanded="item.id === openId"
              :aria-disabled="item.id === openId"
              :aria-controls="`${name}-${item.id}`"
              @click="pick(item.id)"
            >
              <span class="label">{{ item.title }}</span>
              <span class="arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" /></svg>
              </span>
            </button>
          </h3>
          <div v-show="item.id === openId" :id="`${name}-${item.id}`" class="panel">
            <slot :item="item" />
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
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

@media (min-width: 768px) {
  .list {
    gap: 12px;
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
}
</style>
