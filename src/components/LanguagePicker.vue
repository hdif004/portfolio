<script setup>
import { inject, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCALE_PATHS } from '../i18n.js'

/**
 * Un globe qui ouvre le choix de la langue. Chaque langue est un vrai lien vers son URL (`/` et
 * `/en`) : les robots le suivent et chaque version est indexée séparément.
 */
defineProps({
  /** Dans le menu mobile : les langues s'ouvrent à côté du globe, pas en dessous. */
  inline: { type: Boolean, default: false },
})

/** Les pages de service indiquent leurs propres adresses ; sinon, celles de l'accueil. */
const paths = inject('localePaths', LOCALE_PATHS)

const NAMES = { fr: 'Français', en: 'English' }

const { t, locale } = useI18n()
const id = useId()
const root = ref(null)
const button = ref(null)
const open = ref(false)

const close = () => (open.value = false)

const pick = (event, code) => {
  if (code !== locale.value) return
  event.preventDefault()
  close()
  button.value.focus()
}

/** Échap ne ferme que ce choix, pas le menu mobile qui le contient. */
const onEscape = (event) => {
  if (!open.value) return
  event.stopPropagation()
  close()
  button.value.focus()
}

const onOutside = (event) => {
  if (!root.value.contains(event.target)) close()
}
const onFocusOut = (event) => {
  if (event.relatedTarget && !root.value.contains(event.relatedTarget)) close()
}

onMounted(() => {
  document.addEventListener('pointerdown', onOutside)
  window.addEventListener('scroll', close, { passive: true })
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside)
  window.removeEventListener('scroll', close)
})
</script>

<template>
  <div
    ref="root"
    class="picker"
    :class="{ 'is-inline': inline, 'is-open': open }"
    @keydown.esc="onEscape"
    @focusout="onFocusOut"
  >
    <button
      ref="button"
      type="button"
      class="globe"
      :aria-expanded="open"
      :aria-controls="id"
      :aria-label="t('a11y.language')"
      @click="open = !open"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </svg>
    </button>
    <Transition name="choices">
      <ul v-show="open" :id="id" class="choices">
        <li v-for="(path, code) in paths" :key="code">
          <a
            :href="path"
            :hreflang="code"
            :lang="code"
            :aria-label="`${code.toUpperCase()}, ${NAMES[code]}`"
            :aria-current="code === locale ? 'true' : undefined"
            @click="pick($event, code)"
            >{{ code.toUpperCase() }}</a
          >
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.picker {
  position: relative;
}

.globe {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: var(--color-ink-soft);
  transition:
    background-color 0.2s,
    color 0.2s;
}

.is-open .globe {
  background: var(--color-green-pale);
  color: var(--color-green);
}

.globe svg {
  width: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  transition: transform 0.6s var(--ease-spring);
}

.is-open svg {
  transform: rotate(180deg);
}

.choices {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border-radius: 28px;
  background: #fff;
  box-shadow: 0 24px 44px -20px rgb(30 43 33 / 0.5);
  translate: -50% 0;
}

.choices a {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: var(--color-ink-soft);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.choices a[aria-current] {
  background: var(--color-green);
  color: #fff;
}

@media (hover: hover) {
  .globe:hover,
  .choices a:not([aria-current]):hover {
    background: var(--color-green-pale);
    color: var(--color-green);
  }
}

/* Menu mobile : tout sur une ligne. */
.is-inline {
  display: flex;
  align-items: center;
  gap: 8px;
}

.is-inline .choices {
  position: static;
  flex-direction: row;
  padding: 0;
  box-shadow: none;
  translate: none;
}

.choices-enter-active,
.choices-leave-active {
  transform-origin: 50% 0;
  transition:
    opacity 0.18s,
    transform 0.35s var(--ease-spring);
}

.choices-enter-from,
.choices-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.8);
}

.is-inline .choices-enter-from,
.is-inline .choices-leave-to {
  transform: translateX(-14px);
}
</style>
