<script setup>
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import LanguagePicker from './LanguagePicker.vue'
import LogoDevay from './LogoDevay.vue'
import { navigateTo, sectionHref, SECTIONS } from '../navigation.js'

const props = defineProps({
  /** Faux sur les pages de service : les liens ramènent à l'accueil. */
  home: { type: Boolean, default: true },
})

const { t, locale } = useI18n()
const hrefOf = (id) => sectionHref(id, props.home, locale.value)

/** Le logo ramène à l'accueil et le bouton vert au contact : inutile de les répéter ici. */
const NAV = ['about', 'projects', 'services']

const open = ref(false)
const burger = ref(null)
const logo = ref(null)

const go = (event, id) => {
  open.value = false
  if (!hrefOf(id).startsWith('#')) return
  event.preventDefault()
  navigateTo(id)
}

const onKeydown = async (event) => {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  await nextTick()
  burger.value?.focus()
}

/* ---------- Au scroll : la barre s'efface en descendant et revient en remontant ---------- */

const floating = ref(false)
const hidden = ref(false)
let lastY = 0

/** Sur mobile, la barre couvrirait le laptop qui réagit au formulaire : elle attend la fin. */
const isFilling = () => {
  const form = window.innerWidth < 900 && document.activeElement?.closest('#contact form')
  if (!form) return false
  const { top, bottom } = form.getBoundingClientRect()
  return top < window.innerHeight / 2 && bottom > 0
}
const onFocus = () => {
  if (!open.value && isFilling()) hidden.value = true
}

const onScroll = () => {
  const y = window.scrollY
  floating.value = y > 24
  if (y < 80) hidden.value = false
  else if (Math.abs(y - lastY) > 6) hidden.value = !open.value && (y > lastY || isFilling())
  lastY = y
}

/* ---------- Pastille qui glisse sous le lien survolé, ou sous la section affichée ---------- */

const nav = ref(null)
const active = ref(null)
const pill = reactive({ x: 0, w: 0, on: false, moving: false })

const movePill = (id) => {
  const link = id && nav.value?.querySelector(`[data-id="${id}"]`)
  if (!link) return (pill.on = false)
  // Première apparition : la pastille éclot sur place au lieu de traverser la barre.
  pill.moving = pill.on
  Object.assign(pill, { x: link.offsetLeft, w: link.offsetWidth, on: true })
}

let observer
onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('focusin', onFocus)
  onScroll()

  if (!props.home) return

  // Section qui passe au milieu de l'écran.
  observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) active.value = target.id
        else if (active.value === target.id) active.value = null
      }
      movePill(active.value)
    },
    { rootMargin: '-50% 0px -50% 0px' },
  )
  for (const id of NAV) observer.observe(document.getElementById(id))
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('focusin', onFocus)
  observer?.disconnect()
})
</script>

<template>
  <header
    id="top"
    class="header"
    :class="{ 'is-floating': floating || open, 'is-hidden': hidden }"
    @focusin="hidden = false"
  >
    <div class="bar">
      <a
        :href="hrefOf('hero')"
        class="logo"
        :aria-label="t('brand')"
        @click="go($event, 'hero')"
        @pointerenter="$event.pointerType === 'mouse' && logo.cut()"
        @focus="$event.target.matches(':focus-visible') && logo.cut()"
      >
        <LogoDevay ref="logo" class="logo-image" />
      </a>

      <nav ref="nav" class="nav" :aria-label="t('a11y.mainNav')" @pointerleave="movePill(active)">
        <span
          aria-hidden="true"
          class="pill"
          :class="{ 'is-on': pill.on, 'is-moving': pill.moving }"
          :style="{ width: `${pill.w}px`, '--x': `${pill.x}px` }"
        ></span>
        <a
          v-for="id in NAV"
          :key="id"
          :href="hrefOf(id)"
          :data-id="id"
          :aria-current="active === id ? 'true' : undefined"
          @pointerenter="movePill(id)"
          @click="go($event, id)"
          >{{ t(`nav.${id}`) }}</a
        >
      </nav>

      <div class="actions">
        <LanguagePicker class="lang" />
        <a class="btn btn-primary start" href="#contact" @click="go($event, 'contact')">{{
          t('nav.start')
        }}</a>
        <button
          ref="burger"
          type="button"
          class="burger"
          :class="{ 'is-open': open }"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          :aria-label="open ? t('a11y.closeMenu') : t('a11y.openMenu')"
          @click="open = !open"
        >
          <span></span><span></span>
        </button>
      </div>
    </div>

    <Transition name="menu">
      <nav v-show="open" id="mobile-menu" class="menu" :aria-label="t('a11y.mainNav')">
        <a
          v-for="(id, i) in SECTIONS"
          :key="id"
          :href="hrefOf(id)"
          :style="{ '--i': i }"
          @click="go($event, id)"
          >{{ t(`nav.${id}`) }}</a
        >
        <LanguagePicker inline class="menu-lang" :style="{ '--i': SECTIONS.length }" />
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
/* Transparente et sans trait en haut de page ; une barre flottante dès qu'on a défilé. */
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  padding: 8px 12px 0;
  pointer-events: none;
  transition: transform 0.45s var(--ease-out);
}

.header.is-hidden {
  transform: translateY(-110%);
}

.bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  max-width: 1180px;
  height: 60px;
  margin-inline: auto;
  padding: 0 8px 0 12px;
  pointer-events: auto;
}

.bar::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: 999px;
  background: rgb(255 255 255 / 0.86);
  box-shadow: 0 14px 34px -18px rgb(30 43 33 / 0.38);
  opacity: 0;
  backdrop-filter: blur(14px);
  transition: opacity 0.35s;
}

.is-floating .bar::before {
  opacity: 1;
}

/* ---------- Logo ---------- */
.logo {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding-inline: 6px;
}

/* Le y descend sous la ligne : on centre les capitales, pas le dessin entier. */
.logo-image {
  position: relative;
  top: 3.63px;
  height: 30px;
}

/* ---------- Liens ---------- */
.nav,
.lang {
  display: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.start {
  min-height: 44px;
  padding-inline: 18px;
  font-size: 14px;
}

/* Deux traits qui se croisent. */
.burger {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
}

.burger span {
  position: absolute;
  top: 50%;
  left: 12px;
  width: 20px;
  height: 2px;
  margin-top: -1px;
  border-radius: 2px;
  background: var(--color-ink);
  transform: translateY(-4px);
  transition: transform 0.35s var(--ease-spring);
}

.burger span:last-child {
  transform: translateY(4px);
}

.burger.is-open span {
  transform: rotate(45deg);
}

.burger.is-open span:last-child {
  transform: rotate(-45deg);
}

.menu {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
  padding: 14px 22px;
  border-radius: 28px;
  background: #fff;
  box-shadow: 0 30px 50px -24px rgb(30 43 33 / 0.45);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  pointer-events: auto;
}

.menu > a {
  display: flex;
  align-items: center;
  min-height: 52px;
}

.menu > * {
  animation: menu-item 0.45s var(--ease-out) calc(var(--i) * 45ms) backwards;
}

/* Le globe s'aligne sur le texte des liens. */
.menu-lang {
  margin: 6px 0 4px -11px;
}

@keyframes menu-item {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

.menu-enter-active,
.menu-leave-active {
  transform-origin: 90% 0;
  transition:
    opacity 0.2s,
    transform 0.35s var(--ease-out);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.96);
}

/* Petits écrans : tout se resserre pour garder le bouton du menu dans la barre. */
@media (max-width: 389px) {
  .bar {
    gap: 4px;
    padding-inline: 6px 4px;
  }

  .logo-image {
    top: 3px;
    height: 25px;
  }

  .start {
    padding-inline: 12px;
    font-size: 13px;
  }
}

@media (min-width: 900px) {
  .bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    padding: 0 8px 0 20px;
  }

  .logo {
    justify-self: start;
  }

  .logo-image {
    top: 4.12px;
    height: 34px;
  }

  .nav {
    position: relative;
    display: flex;
    font-size: 15px;
    font-weight: 600;
  }

  .nav a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding-inline: 18px;
    color: var(--color-ink-soft);
    transition: color 0.2s;
  }

  .nav a:hover,
  .nav a[aria-current] {
    color: var(--color-green);
  }

  .pill {
    position: absolute;
    top: 4px;
    bottom: 4px;
    left: 0;
    z-index: -1;
    border-radius: 999px;
    background: var(--color-green-pale);
    opacity: 0;
    transform: translateX(var(--x)) scale(0.7);
    transition:
      opacity 0.2s,
      transform 0.2s;
  }

  .pill.is-on {
    opacity: 1;
    transform: translateX(var(--x));
  }

  .pill.is-moving {
    transition:
      opacity 0.2s,
      width 0.4s var(--ease-spring),
      transform 0.4s var(--ease-spring);
  }

  .actions {
    justify-self: end;
    gap: 8px;
  }

  .lang {
    display: block;
  }

  .burger,
  .menu {
    display: none;
  }
}
</style>
