<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * Fenêtre du bureau simulé dans la hero : titre à gauche, boutons ronds à droite (réduire,
 * agrandir, fermer). Les tailles sont en `cqw`, relatives à l'écran du mockup.
 */
const props = defineProps({
  title: { type: String, required: true },
  maximized: { type: Boolean, default: false },
  active: { type: Boolean, default: false },
  /** Barre de titre claire, pour les documents. */
  light: { type: Boolean, default: false },
  /** Position quand la fenêtre n'est pas agrandie : { top, left, right, bottom }. */
  windowed: { type: Object, required: true },
})

const emit = defineEmits(['focus', 'minimize', 'toggle-maximize', 'close'])

const { t } = useI18n()

const frame = computed(() =>
  props.maximized
    ? { top: '0', left: '0', right: '0', bottom: 'var(--taskbar-h)' }
    : props.windowed,
)
</script>

<template>
  <div
    role="dialog"
    :aria-label="title"
    class="os-window absolute flex flex-col overflow-hidden bg-code"
    :class="[active ? 'z-20' : 'z-10', { 'is-maximized': maximized, 'is-light': light }]"
    :style="frame"
    @pointerdown="emit('focus')"
  >
    <div class="title-bar" @dblclick.self="emit('toggle-maximize')">
      <span class="name">{{ title }}</span>
      <slot name="actions" />
      <button
        type="button"
        class="control"
        :aria-label="t('hero.os.minimize')"
        @click="emit('minimize')"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6h6" /></svg>
      </button>
      <button
        type="button"
        class="control"
        :aria-label="maximized ? t('hero.os.restore') : t('hero.os.maximize')"
        @click="emit('toggle-maximize')"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path v-if="maximized" d="M5.2 2.8v2.4H2.800M6.8 9.2V6.8h2.4" />
          <path v-else d="M6.8 3h2.2v2.200M5.2 9H3V6.8" />
        </svg>
      </button>
      <button
        type="button"
        class="control is-close"
        :aria-label="t('hero.os.close')"
        @click="emit('close')"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" /></svg>
      </button>
    </div>
    <div class="min-h-0 flex-1">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.os-window {
  border-radius: max(7px, 1.2cqw);
  box-shadow:
    0 0 0 1px rgb(0 0 0 / 0.35),
    inset 0 0 0 1px rgb(255 255 255 / 0.12),
    0 2.4cqw 5cqw rgb(10 14 32 / 0.5);
  transition:
    top 0.3s var(--ease-out),
    left 0.3s var(--ease-out),
    right 0.3s var(--ease-out),
    bottom 0.3s var(--ease-out),
    border-radius 0.3s;
}

.os-window.is-maximized {
  border-radius: 0;
}

.title-bar {
  display: flex;
  flex: none;
  align-items: center;
  height: max(26px, 4.4cqw);
  padding: 0 0.7cqw 0 2.2cqw;
  background: #2b2b2f;
  color: #d6d6dc;
  font-size: max(11px, 1.45cqw);
  font-weight: 600;
  user-select: none;
}

.is-light .title-bar {
  background: #f4f4f6;
  color: #3a3a3f;
}

.name {
  margin-right: auto;
  pointer-events: none;
}

/* La zone cliquable est plus large que le rond. */
.control {
  display: grid;
  place-items: center;
  width: max(23px, 3.3cqw);
  height: 100%;
  cursor: pointer;
}

.control svg {
  width: max(17px, 2.4cqw);
  border-radius: 50%;
  background: rgb(128 128 140 / 0.24);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.1;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition:
    background-color 0.2s,
    transform 0.3s var(--ease-spring);
}

.control:hover svg {
  background: rgb(128 128 140 / 0.5);
  transform: scale(1.1);
}

.is-close:hover svg {
  background: #ff5f57;
  color: #fff;
}

.control:focus-visible {
  outline: 2px solid #7ab8ff;
  outline-offset: -2px;
  border-radius: 6px;
}
</style>
