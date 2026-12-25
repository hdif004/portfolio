<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import HeroCardContent from '../HeroCardContent.vue'
import LaptopMockup from '../LaptopMockup.vue'
import PhoneMockup from '../PhoneMockup.vue'
import { prefersReducedMotion } from '../../motion.js'
import { navigateTo, setBeforeLeavingHero } from '../../navigation.js'

const { t } = useI18n()

/**
 * `intro` : la séquence d'ouverture (CSS) est en cours. Elle est coupée à la première
 * interaction, sinon les animations rejoueraient leurs états de départ quand on rouvre une fenêtre.
 */
const intro = ref(true)
const endIntro = () => (intro.value = false)
const INTRO_DURATION = 1000
let introTimer

/* ---------- Fermeture du capot au scroll ---------- */

const heroEl = ref(null)
const sceneEl = ref(null)
let reducedMotion = false
let frame = 0
let lastTime = 0
/** Fermeture affichée, qui rattrape en douceur la fermeture demandée par le scroll. */
let shown = 0
/** Fermeture imposée (0 → 1) avant une navigation, en plus de celle due au scroll. */
let forcedClose = 0
let forcedTimer

/** Sur mobile, un téléphone remplace l'ordinateur : il s'éteint au scroll au lieu de se fermer. */
const isPhoneLayout = () => window.matchMedia('(max-width: 767.98px)').matches
const phoneOff = ref(false)
let forcedPhoneOff = false

const clamp01 = (n) => Math.min(1, Math.max(0, n))
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)

/**
 * Bureau : la section est plus haute que l'écran et son contenu reste collé en haut, la part déjà
 * parcourue referme le capot (0 en haut, 1 fermé).
 */
const scrollProgress = () => {
  const rect = heroEl.value.getBoundingClientRect()
  const range = rect.height - window.innerHeight
  return range > 0 ? clamp01(-rect.top / range) : 0
}

const updatePhone = () => {
  const scrolled = -heroEl.value.getBoundingClientRect().top / window.innerHeight
  // Hystérésis : le téléphone ne clignote pas quand on s'arrête pile sur le seuil.
  if (forcedPhoneOff || scrolled > 0.5) phoneOff.value = true
  else if (scrolled < 0.35) phoneOff.value = false
}

/** Pose la fermeture dans une variable CSS, sans re-rendu Vue à chaque image. */
const updateLid = (time) => {
  frame = 0
  const scene = sceneEl.value
  if (!scene || !heroEl.value) return
  if (isPhoneLayout()) return updatePhone()
  if (reducedMotion) return

  // La molette avance par crans : on lisse, à la même vitesse quel que soit l'écran (60, 120 Hz).
  const target = Math.max(scrollProgress(), forcedClose)
  const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16
  shown += (target - shown) * (1 - Math.exp(-elapsed / 70))
  if (Math.abs(target - shown) < 0.0008) shown = target

  if (shown > 0) {
    endIntro()
    scene.dataset.closing = ''
  } else {
    delete scene.dataset.closing
  }
  const close = easeInOut(shown)
  scene.style.setProperty('--close', close.toFixed(4))
  // Les cartes sont transparentes à partir de 0,2 (voir .float) : elles ne sont plus cliquables.
  scene.toggleAttribute('data-cards-hidden', close >= 0.2)

  lastTime = shown === target ? 0 : time
  if (shown !== target) requestUpdate()
}

const requestUpdate = () => {
  if (!frame) frame = requestAnimationFrame(updateLid)
}

/**
 * Referme le capot avant une navigation (voir navigation.js). Résout une fois le capot posé ;
 * immédiatement s'il est déjà fermé par le scroll.
 */
const closeLid = () =>
  new Promise((resolve) => {
    if (shown >= 1) return resolve()
    clearTimeout(forcedTimer)
    forcedClose = 1
    requestUpdate()

    const startedAt = performance.now()
    const wait = () => {
      if (shown < 0.985 && performance.now() - startedAt < 900) return requestAnimationFrame(wait)
      // Une fois la page partie plus bas, le scroll suffit à garder le capot fermé.
      forcedTimer = setTimeout(() => {
        forcedClose = 0
        requestUpdate()
      }, 1500)
      resolve()
    }
    wait()
  })

/** Éteint le téléphone avant une navigation, le temps qu'on voie l'écran s'éteindre. */
const powerOffPhone = () =>
  new Promise((resolve) => {
    if (phoneOff.value) return resolve()
    clearTimeout(forcedTimer)
    forcedPhoneOff = true
    phoneOff.value = true
    setTimeout(resolve, reducedMotion ? 0 : 300)
    forcedTimer = setTimeout(() => {
      forcedPhoneOff = false
      requestUpdate()
    }, 1500)
  })

const beforeLeavingHero = () => {
  if (isPhoneLayout()) return powerOffPhone()
  return reducedMotion ? Promise.resolve() : closeLid()
}

/* ---------- Les cartes suivent la souris ---------- */

const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }
let mouseFrame = 0

const followMouse = () => {
  mouseFrame = 0
  mouse.x += (mouse.targetX - mouse.x) * 0.09
  mouse.y += (mouse.targetY - mouse.y) * 0.09
  sceneEl.value?.style.setProperty('--mx', mouse.x.toFixed(3))
  sceneEl.value?.style.setProperty('--my', mouse.y.toFixed(3))
  const remaining = Math.abs(mouse.targetX - mouse.x) + Math.abs(mouse.targetY - mouse.y)
  if (remaining > 0.004) mouseFrame = requestAnimationFrame(followMouse)
}

const aim = (x, y) => {
  Object.assign(mouse, { targetX: x, targetY: y })
  if (!mouseFrame) mouseFrame = requestAnimationFrame(followMouse)
}

const onPointerMove = (event) => {
  if (reducedMotion || event.pointerType !== 'mouse') return
  aim((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1)
}

onMounted(() => {
  reducedMotion = prefersReducedMotion()
  if (reducedMotion) endIntro()
  else introTimer = setTimeout(endIntro, INTRO_DURATION)

  setBeforeLeavingHero(beforeLeavingHero)
  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate, { passive: true })
  requestUpdate()
})

onBeforeUnmount(() => {
  clearTimeout(introTimer)
  clearTimeout(forcedTimer)
  cancelAnimationFrame(frame)
  cancelAnimationFrame(mouseFrame)
  window.removeEventListener('scroll', requestUpdate)
  window.removeEventListener('resize', requestUpdate)
  setBeforeLeavingHero(null)
})
</script>

<template>
  <!--
    Bureau : la section est plus haute que l'écran, son contenu reste collé en haut pendant que le
    scroll referme le capot (voir updateLid), puis la page continue normalement.
  -->
  <section
    id="hero"
    ref="heroEl"
    class="hero"
    @pointermove.passive="onPointerMove"
    @pointerleave="aim(0, 0)"
  >
    <!-- Titre conservé pour les lecteurs d'écran et le référencement : le mockup fait office de hero. -->
    <h1 class="sr-only">{{ t('hero.name') }}, {{ t('hero.title') }} ({{ t('hero.specialty') }})</h1>

    <div class="pin">
      <!-- Mobile : un téléphone à explorer -->
      <div v-pause-offscreen class="phone-stage">
        <PhoneMockup :off="phoneOff" />
      </div>

      <!-- Tablette et ordinateur : laptop, avec les cartes de chaque côté -->
      <div ref="sceneEl" v-pause-offscreen class="scene">
        <LaptopMockup :intro="intro" @interact="endIntro" />
        <div class="floats">
          <div class="float float-left">
            <a class="float-in" href="#projects" @click.prevent="navigateTo('projects')">
              <HeroCardContent class="float-body" card="stores" />
              <span class="sr-only">{{ t('hero.seeWork') }}</span>
            </a>
          </div>
          <div class="float float-right">
            <a class="float-in" href="#contact" @click.prevent="navigateTo('contact')">
              <HeroCardContent class="float-body" card="project" />
              <span class="sr-only">{{ t('hero.contactMe') }}</span>
            </a>
          </div>
        </div>
      </div>

      <div class="cta">
        <p>{{ t('hero.status') }}</p>
        <div class="cta-buttons">
          <a class="btn btn-primary" href="#projects" @click.prevent="navigateTo('projects')">{{
            t('hero.seeWork')
          }}</a>
          <a class="btn btn-secondary" href="#contact" @click.prevent="navigateTo('contact')">{{
            t('hero.contactMe')
          }}</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  background: radial-gradient(ellipse at 50% 340px, #e9efe3 0%, var(--color-paper) 70%);
}

.pin {
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-x: clip;
  padding: calc(var(--header-h) + 20px) var(--gutter) 36px;
}

/* ---------- Mobile ---------- */
.phone-stage {
  position: relative;
  display: flex;
  justify-content: center;
  width: 100%;
}

.scene {
  display: none;
}

.cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
  max-width: 350px;
  margin-top: 24px;
  text-align: center;
}

.cta p {
  color: var(--color-ink-soft);
  font-size: 15px;
  font-weight: 600;
}

.cta-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

/* ---------- Tablette et ordinateur ---------- */
@media (min-width: 768px) {
  .hero {
    --pin-h: max(100svh, 560px);
    height: calc(var(--pin-h) + 50svh);
  }

  .pin {
    position: sticky;
    top: 0;
    justify-content: center;
    min-height: var(--pin-h);
    padding-block: calc(var(--header-h) + 10px) 20px;
  }

  .phone-stage {
    display: none;
  }

  /*
   * `--w` : largeur du capot, limitée par la page et par la hauteur disponible (l'ordinateur
   * complet, clavier compris, mesure environ 0,82 fois sa largeur). En se refermant, il remonte un
   * peu pour rester au centre de l'écran.
   */
  .scene {
    --w: max(var(--w-fit), 420px);
    --w-fit: min(80vw, 760px, calc((var(--pin-h) - 440px) * 1.22));
    display: block;
    transform: translateY(calc(var(--close, 0) * var(--w) * -0.12));
  }

  .floats {
    display: flex;
    justify-content: center;
    gap: 28px;
    margin-top: 40px;
  }

  .float {
    width: 250px;
    /* Les cartes s'écartent et s'effacent dès que le capot bouge. */
    --away: calc(var(--close, 0) * 160px);
    opacity: calc(1 - var(--close, 0) * 5);
  }

  /* Une fois le laptop ouvert, les cartes glissent de derrière lui : la gauche, puis la droite. */
  .float-in {
    display: block;
    height: 100%;
    border-radius: 22px;
    transition: scale 0.35s var(--ease-spring);
    animation: float-in 0.75s cubic-bezier(0.3, 1.3, 0.5, 1) 0.85s backwards;
  }

  .float-left {
    --start: 1.25s;
    --from: 130px;
    --lean: 12deg;
  }

  .float-right {
    --from: -130px;
    --lean: -12deg;
  }

  .float-right .float-in {
    animation-delay: 1.75s;
  }

  .float-body {
    height: 100%;
    padding: 18px 18px 20px;
    border: 1px solid var(--color-line);
    border-radius: 22px;
    background: #fff;
    box-shadow: var(--shadow-float);
    transform: perspective(700px) translate(calc(var(--mx, 0) * 14px), calc(var(--my, 0) * 12px))
      rotateX(calc(var(--my, 0) * -7deg)) rotateY(calc(var(--mx, 0) * 9deg));
  }

  .scene[data-cards-hidden] .float-in {
    pointer-events: none;
  }

  .float-body:hover {
    border-color: var(--color-green);
  }

  .float-in:hover {
    scale: 1.05;
  }

  @keyframes float-in {
    from {
      opacity: 0;
      transform: translateX(var(--from)) rotate(var(--lean)) scale(0.7);
    }
  }

  .float-left {
    transform: translateX(calc(var(--away) * -1)) rotate(-4deg);
  }

  .float-right {
    transform: translateX(var(--away)) rotate(3deg);
  }

  .cta {
    flex-flow: row wrap;
    justify-content: center;
    gap: 14px 28px;
    max-width: 760px;
    margin-top: 30px;
  }

  .cta-buttons {
    flex-direction: row;
    width: auto;
  }
}

/* Assez large pour poser les cartes de chaque côté de l'écran. */
@media (min-width: 1024px) {
  .scene {
    --w-fit: min(100vw - 412px, 1200px, calc((var(--pin-h) - 176px) * 1.22));
  }

  .floats {
    display: contents;
  }

  .float {
    position: absolute;
    width: 190px;
  }

  .float-left {
    right: calc(100% + 6px);
    top: 9%;
    transform: translateX(calc(var(--away) * -1)) rotate(-6deg);
  }

  .float-right {
    left: calc(100% + 6px);
    top: 22%;
    transform: translateX(var(--away)) rotate(5deg);
  }
}

/* Moins d'animations : pas de capot qui se ferme, donc pas de zone à parcourir. */
@media (min-width: 768px) and (prefers-reduced-motion: reduce) {
  .hero {
    height: auto;
  }
}
</style>
