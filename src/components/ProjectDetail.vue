<script setup>
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ProjectVisual from './ProjectVisual.vue'
import { prefersReducedMotion } from '../motion.js'

/**
 * Fiche détaillée d'un projet, dans un <dialog> natif : le navigateur gère le piège du focus, la
 * touche Échap et le retour du focus. La carte cliquée se transforme en fiche (View Transitions) ;
 * les navigateurs qui ne connaissent pas cet effet affichent simplement la fiche.
 */
const { t, tm, rt } = useI18n()

const dialog = ref(null)
const project = ref(null)
const base = computed(() => `projects.items.${project.value?.id}`)
let card = null

const morph = (from, to, update) => {
  if (!document.startViewTransition || prefersReducedMotion()) return update()
  from.style.viewTransitionName = 'project'
  const transition = document.startViewTransition(async () => {
    await update()
    from.style.viewTransitionName = ''
    to.style.viewTransitionName = 'project'
  })
  return transition.finished.finally(() => (to.style.viewTransitionName = ''))
}

const lockScroll = (locked) => {
  const root = document.documentElement
  // La largeur de la barre de défilement est compensée, pour que la page ne bouge pas.
  root.style.paddingRight = locked ? `${window.innerWidth - root.clientWidth}px` : ''
  root.style.overflow = locked ? 'hidden' : ''
}

const open = (selected, element) => {
  card = element
  return morph(card, dialog.value, async () => {
    project.value = selected
    await nextTick()
    lockScroll(true)
    dialog.value.showModal()
    dialog.value.scrollTop = 0
  })
}

const close = () => morph(dialog.value, card, () => dialog.value.close())

const onClosed = () => {
  lockScroll(false)
  project.value = null
}

defineExpose({ open })
</script>

<template>
  <!-- Un clic dont la cible est le <dialog> lui-même tombe sur le fond assombri. -->
  <dialog
    ref="dialog"
    class="detail"
    aria-labelledby="project-detail-title"
    @cancel.prevent="close"
    @click.self="close"
    @close="onClosed"
  >
    <div v-if="project" class="inner">
      <button type="button" class="close" :aria-label="t('projects.close')" @click="close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>

      <div v-tilt class="visual-box"><ProjectVisual :project="project" /></div>

      <div class="text">
        <p class="meta">{{ t(`${base}.meta`) }}</p>
        <h2 id="project-detail-title">{{ t(`${base}.title`) }}</h2>
        <h3>{{ t('projects.work') }}</h3>
        <ul class="work">
          <li v-for="(line, i) in tm(`${base}.details`)" :key="i" :style="{ '--i': i }">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            {{ rt(line) }}
          </li>
        </ul>
        <div class="foot">
          <a class="btn btn-primary" :href="project.link" target="_blank" rel="noopener noreferrer"
            >{{ t('projects.viewSite')
            }}<span class="sr-only"> ({{ t('projects.newTab') }})</span></a
          >
          <ul class="tags">
            <li v-for="tag in tm(`${base}.tags`)" :key="rt(tag)" class="tag">{{ rt(tag) }}</li>
          </ul>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.detail {
  width: min(1000px, 100vw - 24px);
  max-width: none;
  max-height: calc(100dvh - 24px);
  margin: auto;
  overflow-y: auto;
  border-radius: var(--radius-panel);
  background: #fff;
  color: var(--color-ink);
  overscroll-behavior: contain;
}

.detail::backdrop {
  background: rgb(20 28 22 / 0.55);
}

.inner {
  position: relative;
  padding: 12px;
}

.close {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 8px 18px -8px rgb(30 43 33 / 0.5);
  transition: transform 0.35s var(--ease-spring);
}

.close:hover {
  transform: rotate(90deg);
}

.close svg {
  width: 18px;
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 2.4;
  stroke-linecap: round;
}

.text {
  padding: 20px 10px 14px;
}

.meta {
  color: var(--color-ink-soft);
  font-size: 14px;
}

h2 {
  margin-top: 4px;
  color: var(--color-green);
  font-size: 25px;
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.02em;
}

h3 {
  margin-top: 20px;
  font-size: 15px;
  font-weight: 700;
}

.work {
  display: grid;
  gap: 10px;
  margin-top: 12px;
}

.work li {
  display: flex;
  gap: 12px;
  color: #2b3a2f;
  font-size: 16px;
  line-height: 1.5;
  animation: line-in 0.5s var(--ease-out) calc(0.3s + var(--i) * 70ms) backwards;
}

@keyframes line-in {
  from {
    opacity: 0;
    transform: translateX(-16px);
  }
}

.work svg {
  flex: none;
  width: 24px;
  height: 24px;
  padding: 5px;
  border-radius: 50%;
  background: var(--color-green-pale);
  fill: none;
  stroke: var(--color-green);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.foot {
  display: grid;
  gap: 16px;
  margin-top: 24px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (min-width: 900px) {
  .inner {
    display: grid;
    grid-template-columns: 1.08fr 1fr;
    gap: 12px;
    padding: 16px;
  }

  .visual-box :deep(.visual) {
    height: 100%;
    min-height: 420px;
    padding: 0;
    aspect-ratio: auto;
  }

  /* Le navigateur sort un peu du cadre : la capture est plus grande, donc plus lisible. */
  .visual-box :deep(.browser-mock) {
    position: absolute;
    top: 14%;
    left: 8%;
    width: 112%;
  }

  .visual-box :deep(.phone-in) {
    right: 9%;
    bottom: -7%;
    width: 31%;
  }

  .text {
    padding: 34px 24px 20px 28px;
  }

  h2 {
    padding-right: 36px;
    font-size: 29px;
  }

  .foot {
    margin-top: 28px;
  }

  .foot .btn {
    justify-self: start;
  }
}
</style>

<style>
/* Carte → fiche : la boîte grandit, le contenu se fond de l'un à l'autre. */
::view-transition-group(project) {
  overflow: clip;
  border-radius: 22px;
  animation-duration: 0.5s;
  animation-timing-function: cubic-bezier(0.3, 1, 0.3, 1);
}

::view-transition-old(project),
::view-transition-new(project) {
  height: 100%;
  object-fit: cover;
  object-position: top left;
}
</style>
