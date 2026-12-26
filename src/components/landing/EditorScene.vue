<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayOnView } from '../../composables/usePlayOnView.js'

/** L'éditeur de thème, en miniature : chaque réglage change la section en direct. */
const PRODUCTS = [
  {
    id: 'essential',
    price: 29,
    shape: 'M38 18h24v14l10 14v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V46l10-14z',
  },
  { id: 'classic', price: 45, shape: 'M38 22h24v6.5a30 30 0 1 1-24 0z' },
  { id: 'signature', price: 79, shape: 'M24 42h52l-6 46H30z M38 42c0-24 24-24 24 0', bag: true },
]
/** Couleur principale et couleur douce, comme dans la démo de l'accueil. */
const COLORS = [
  { id: 'green', deep: '#2f5d3a', pale: '#e3ebde' },
  { id: 'blue', deep: '#27406b', pale: '#dfe7f3' },
  { id: 'clay', deep: '#93452b', pale: '#f5e4db' },
]

const { t } = useI18n()
const root = ref(null)
const title = ref(t('landing.editor.collection'))
const columns = ref(3)
const color = ref(COLORS[0])
const showPrice = ref(true)
const showButton = ref(false)

/** Un premier réglage change tout seul, pour donner envie d'essayer les autres. */
const { stop } = usePlayOnView(
  root,
  (after) => after(1500, () => (columns.value = 2)),
  () => {},
)
</script>

<template>
  <div
    ref="root"
    class="window"
    :style="{ '--deep': color.deep, '--pale': color.pale }"
    @pointerdown="stop"
    @keydown="stop"
  >
    <div class="bar">
      <span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>
      <span>{{ t('landing.editor.name') }}</span>
    </div>

    <div class="editor">
      <div class="preview" role="group" :aria-label="t('landing.editor.preview')">
        <p class="heading">{{ title || '\u00a0' }}</p>
        <TransitionGroup tag="ul" name="tile" class="grid" :style="{ '--columns': columns }">
          <li v-for="product in PRODUCTS.slice(0, columns)" :key="product.id">
            <span class="thumb" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <path :d="product.shape" :class="{ bag: product.bag }" />
              </svg>
            </span>
            <strong>{{ t(`try.shop.${product.id}`) }}</strong>
            <span v-if="showPrice">{{ t('try.shop.price', { amount: product.price }) }}</span>
          </li>
        </TransitionGroup>
        <Transition name="tile">
          <span v-if="showButton" class="all">{{ t('landing.editor.all') }}</span>
        </Transition>
      </div>

      <div class="panel" role="group" :aria-label="t('landing.editor.settings')">
        <label class="field">
          <span>{{ t('landing.editor.heading') }}</span>
          <input v-model="title" type="text" maxlength="24" autocomplete="off" />
        </label>

        <fieldset class="field">
          <legend>{{ t('landing.editor.columns') }}</legend>
          <div class="columns" :style="{ '--i': columns - 1 }">
            <span aria-hidden="true" class="pill"></span>
            <label v-for="n in 3" :key="n">
              <input
                v-model="columns"
                type="radio"
                name="editor-columns"
                :value="n"
                class="sr-only"
              />
              <span>{{ n }}</span>
            </label>
          </div>
        </fieldset>

        <fieldset class="field">
          <legend>{{ t('landing.editor.color') }}</legend>
          <div class="colors">
            <label v-for="item in COLORS" :key="item.id" :style="{ '--swatch': item.deep }">
              <input
                v-model="color"
                type="radio"
                name="editor-color"
                :value="item"
                class="sr-only"
              />
              <span class="sr-only">{{ t(`landing.editor.colors.${item.id}`) }}</span>
            </label>
          </div>
        </fieldset>

        <label class="switch">
          <span>{{ t('landing.editor.price') }}</span>
          <input v-model="showPrice" type="checkbox" role="switch" />
        </label>
        <label class="switch">
          <span>{{ t('landing.editor.button') }}</span>
          <input v-model="showButton" type="checkbox" role="switch" />
        </label>
      </div>
    </div>
  </div>
</template>

<style scoped>
.window {
  container-type: inline-size;
  overflow: hidden;
  border: 1px solid #dedacd;
  border-radius: 20px;
  background: #fff;
  box-shadow: var(--shadow-deep);
}

.bar {
  position: relative;
  display: grid;
  place-items: center;
  height: 42px;
  border-bottom: 1px solid var(--color-line);
  background: #f7f5ef;
  color: var(--color-ink-soft);
  font-size: 13px;
  font-weight: 600;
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

/* ---------- Aperçu ---------- */
.preview {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 290px;
  padding: 18px;
  overflow: hidden;
}

.heading {
  overflow: hidden;
  margin-bottom: 14px;
  color: var(--deep);
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  transition: color 0.3s;
  white-space: nowrap;
}

.grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  gap: 12px;
}

.grid li {
  display: grid;
  color: var(--color-ink-soft);
  font-size: 13px;
  line-height: 1.45;
}

.grid strong {
  color: var(--color-ink);
}

.thumb {
  display: grid;
  place-items: center;
  height: 116px;
  margin-bottom: 8px;
  border-radius: 14px;
  background: var(--pale);
  transition: background-color 0.3s;
}

.thumb svg {
  width: 64px;
  fill: var(--deep);
  transition: fill 0.3s;
}

.bag {
  stroke: var(--deep);
  stroke-width: 5;
}

.all {
  align-self: center;
  margin-top: 12px;
  padding: 8px 18px;
  border-radius: 999px;
  background: var(--deep);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.tile-move,
.tile-enter-active {
  transition:
    opacity 0.3s,
    transform 0.55s var(--ease-spring);
}

.tile-enter-from {
  opacity: 0;
  transform: scale(0.8);
}

.tile-leave-active {
  position: absolute;
  opacity: 0;
}

/* ---------- Réglages ---------- */
.panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 18px;
  align-content: start;
  padding: 18px;
  border-top: 1px solid var(--color-line);
  background: var(--color-paper);
  font-size: 14px;
  font-weight: 600;
}

.field > span,
legend {
  display: block;
  margin-bottom: 6px;
  color: var(--color-ink-soft);
  font-size: 13px;
}

.field input[type='text'] {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 1.5px solid var(--color-field);
  border-radius: 12px;
  background: #fff;
  outline: 0;
  font-size: 16px;
}

.field input[type='text']:focus {
  border-color: var(--color-green);
  box-shadow: var(--focus-ring);
}

.columns {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 4px;
  border-radius: 999px;
  background: var(--color-green-pale);
}

.pill {
  position: absolute;
  inset: 4px auto 4px 4px;
  width: calc((100% - 8px) / 3);
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 6px 14px -8px rgb(30 43 33 / 0.5);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 0.45s var(--ease-spring);
}

.columns label {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 36px;
  border-radius: 999px;
  color: var(--color-ink-soft);
  font-weight: 700;
  cursor: pointer;
}

.columns label:has(:checked) {
  color: var(--color-green);
}

.colors {
  display: flex;
  gap: 4px;
}

.colors label {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
}

.colors label::before {
  content: '';
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--swatch);
  transition:
    scale 0.35s var(--ease-spring),
    box-shadow 0.2s;
}

.colors label:has(:checked)::before {
  box-shadow:
    0 0 0 3px #fff,
    0 0 0 5px var(--swatch);
  scale: 0.92;
}

.columns label:has(:focus-visible),
.colors label:has(:focus-visible) {
  outline: 2px solid var(--color-green);
  outline-offset: 1px;
}

.switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  cursor: pointer;
}

.switch input {
  position: relative;
  width: 44px;
  height: 26px;
  border-radius: 999px;
  appearance: none;
  background: #cfcbbe;
  cursor: pointer;
  transition: background-color 0.25s;
}

.switch input::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.4s var(--ease-spring);
}

.switch input:checked {
  background: var(--color-green);
}

.switch input:checked::before {
  transform: translateX(18px);
}

@container (min-width: 500px) {
  .editor {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 196px;
  }

  .preview {
    height: auto;
    min-height: 376px;
  }

  .panel {
    grid-template-columns: 1fr;
    border-top: 0;
    border-left: 1px solid var(--color-line);
  }

  .switch + .switch {
    margin-top: -8px;
  }
}
</style>
