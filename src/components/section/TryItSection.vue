<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { lead } from '../../composables/useLead.js'
import { prefersReducedMotion } from '../../motion.js'
import { navigateTo } from '../../navigation.js'

const props = defineProps({
  /** Type de site choisi à l'arrivée. */
  initial: { type: String, default: 'store' },
})

const { t, tm, rt } = useI18n()

const PALETTES = [
  { deep: '#2F5D3A', pale: '#E3EBDE' },
  { deep: '#27406B', pale: '#DFE7F3' },
  { deep: '#93452B', pale: '#F5E4DB' },
  { deep: '#6A3558', pale: '#F1E1EB' },
  { deep: '#74550F', pale: '#F4EACF' },
]

const STOREFRONT =
  'M22 20h56l8 22a9 9 0 0 1-15 5 9 9 0 0 1-14 0 9 9 0 0 1-14 0 9 9 0 0 1-14 0 9 9 0 0 1-15-5zM24 58h52v26H58V66H42v18H24z'
const HOUSE = 'M50 16 86 48h-9v36H58V62H42v22H23V48h-9z'

const PRODUCTS = {
  essential: { price: 29, shape: 'M38 18h24v14l10 14v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V46l10-14z' },
  classic: { price: 45, shape: 'M38 22h24v6.5a30 30 0 1 1-24 0z' },
  signature: { price: 79, bag: true },
}
const SERVICES = {
  advice: {
    shape:
      'M50 20c19 0 34 12 34 27S69 74 50 74c-4 0-7 0-10-1L24 82l4-15c-7-5-12-12-12-20 0-15 15-27 34-27z',
  },
  custom: { shape: 'M50 14c4 22 14 32 36 36-22 4-32 14-36 36-4-22-14-32-36-36 22-4 32-14 36-36z' },
  care: {
    shape:
      'M50 84C26 68 14 54 14 39c0-11 8-19 18-19 8 0 14 4 18 11 4-7 10-11 18-11 10 0 18 8 18 19 0 15-12 29-36 45z',
  },
}

/** Trois démos : elles changent le code, l'accueil et les trois blocs du bas. */
const TYPES = {
  showcase: { cards: ['advice', 'custom', 'care'], shape: HOUSE },
  store: { cards: ['essential', 'classic', 'signature'], bag: true },
  both: { cards: ['custom', 'essential', 'classic'], shape: STOREFRONT },
}
const TYPE_IDS = Object.keys(TYPES)

const type = ref(props.initial)
const demo = computed(() => TYPES[type.value])
const demoText = (key) => t(`try.demo.${type.value}.${key}`)
const menu = computed(() => tm(`try.demo.${type.value}.menu`).map((item) => rt(item)))
const cards = computed(() =>
  demo.value.cards.map((id) => ({ id, ...(PRODUCTS[id] ?? SERVICES[id]) })),
)
const hasShop = computed(() => type.value !== 'showcase')

const input = ref(null)
const brand = ref('')
const shown = computed(() => brand.value.trim() || t('try.yourBrand'))

/** 0 : repos · 1 : le code s'allume · 2 : les blocs arrivent · 3 : la boutique est en couleurs. */
const step = ref(0)
const lit = ref(0)
const cart = ref(0)
const written = ref(false)
const palette = ref(PALETTES[0])
const colors = computed(() => ({ '--deep': palette.value.deep, '--pale': palette.value.pale }))

/** Chaque ligne : balise, valeur mise en avant, fin de balise. */
const lines = computed(() => {
  const tag = (key) => t(`try.code.${key}`)
  const root = tag(type.value === 'store' ? 'store' : 'site')
  const list = (key) => [`  <${tag(key)} ${tag('count')}="`, 'count', '" />']
  const end = {
    store: [list('products'), [`  <${tag('cart')} `, tag('cartValue'), ' />']],
    showcase: [list('services'), [`  <${tag('contact')} `, tag('contactValue'), ' />']],
    both: [list('services'), list('products')],
  }
  return [
    [`<${root} ${tag('name')}="`, shown.value, '">'],
    [`  <${tag('menu')}>`, menu.value.slice(0, 2).join(', '), `</${tag('menu')}>`],
    [`  <${tag('home')}>`],
    [`    <${tag('heading')}>`, demoText('heading'), `</${tag('heading')}>`],
    [`    <${tag('button')}>`, demoText('button'), `</${tag('button')}>`],
    [`  </${tag('home')}>`],
    ...end[type.value],
    [`</${root}>`],
  ]
})

let timers = []
const clearTimers = () => timers.forEach(clearTimeout)
onBeforeUnmount(clearTimers)

const build = () => {
  const name = brand.value.trim()
  if (!name) return input.value.focus()
  clearTimers()

  // La même marque donne toujours la même couleur.
  const sum = [...name.toLowerCase()].reduce((total, char) => total + char.codePointAt(0), 0)
  palette.value = PALETTES[sum % PALETTES.length]
  cart.value = 0
  written.value = false

  if (prefersReducedMotion()) {
    step.value = 3
    return
  }
  step.value = 1
  lit.value = 0
  timers = [
    ...lines.value.map((_, i) => setTimeout(() => (lit.value = i + 1), 420 + i * 110)),
    setTimeout(() => (step.value = 2), 1600),
    setTimeout(() => (step.value = 3), 2650),
  ]
}

/** Un autre type, une fois la démo lancée : on reconstruit tout de suite. */
watch(type, () => {
  if (step.value && brand.value.trim()) build()
})

const buttonLabel = computed(() =>
  t(['try.build', 'try.building', 'try.building', 'try.replay'][step.value]),
)

const goOn = () => {
  lead.value = { brand: brand.value.trim(), need: type.value }
  navigateTo('contact')
}
</script>

<template>
  <section id="try" class="section try">
    <div class="inner">
      <h2 v-reveal>{{ t('try.title') }}</h2>
      <p v-reveal="{ delay: 80 }" class="intro">{{ t('try.intro') }}</p>

      <fieldset v-reveal="{ delay: 130 }" class="types" :style="{ '--i': TYPE_IDS.indexOf(type) }">
        <legend class="sr-only">{{ t('try.typeLabel') }}</legend>
        <span aria-hidden="true" class="types-pill"></span>
        <label v-for="id in TYPE_IDS" :key="id">
          <input v-model="type" type="radio" name="site-type" :value="id" class="sr-only" />
          <span>{{ t(`try.types.${id}`) }}</span>
        </label>
      </fieldset>

      <form v-reveal="{ delay: 180 }" class="brand" @submit.prevent="build">
        <input
          ref="input"
          v-model="brand"
          type="text"
          maxlength="22"
          autocomplete="off"
          enterkeyhint="go"
          :aria-label="t('try.label')"
          :placeholder="t('try.label')"
        />
        <button type="submit" class="btn btn-primary">{{ buttonLabel }}</button>
      </form>

      <div
        v-pause-offscreen
        v-reveal="{ from: 'rise' }"
        class="stage"
        :class="`step-${step}`"
        :style="colors"
      >
        <div class="bar">
          <span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="bar-name">{{ shown }}</span>
        </div>

        <!-- La boutique : inerte tant qu'elle n'est pas construite -->
        <div class="shop" :inert="step !== 3">
          <div class="block shop-head">
            <span class="shop-name">{{ shown }}</span>
            <span class="shop-menu"
              ><span v-for="item in menu" :key="item">{{ item }}</span></span
            >
            <span v-if="hasShop" class="shop-cart" aria-live="polite">{{
              t('try.shop.cart', { count: cart })
            }}</span>
            <button v-else type="button" class="shop-write" @click="written = true">
              {{ t(written ? 'try.written' : 'try.write') }}
            </button>
          </div>

          <div class="block shop-hero">
            <div>
              <p>{{ demoText('line1') }}<br />{{ demoText('line2') }}</p>
              <span class="discover">{{ demoText('button') }}</span>
            </div>
            <span class="disc">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <template v-if="demo.bag">
                  <path d="M24 42h52l-6 46H30z" />
                  <path d="M38 42c0-24 24-24 24 0" class="handle" />
                </template>
                <path v-else :d="demo.shape" />
              </svg>
            </span>
          </div>

          <div class="shop-products">
            <div v-for="card in cards" :key="card.id" class="block product">
              <span class="thumb">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <template v-if="card.bag">
                    <path d="M24 42h52l-6 46H30z" />
                    <path d="M38 42c0-24 24-24 24 0" class="handle" />
                  </template>
                  <path v-else :d="card.shape" />
                </svg>
              </span>
              <span v-if="card.price" class="product-foot">
                <span>
                  <strong>{{ t(`try.shop.${card.id}`) }}</strong>
                  <span>{{ t('try.shop.price', { amount: card.price }) }}</span>
                </span>
                <button
                  type="button"
                  :aria-label="t('try.shop.add', { product: t(`try.shop.${card.id}`) })"
                  @click="cart++"
                >
                  +
                </button>
              </span>
              <span v-else class="product-foot">
                <span>
                  <strong>{{ t(`try.service.${card.id}.title`) }}</strong>
                  <span>{{ t(`try.service.${card.id}.text`) }}</span>
                </span>
              </span>
            </div>
          </div>
        </div>

        <!-- Le code, par-dessus, qui se lève comme un rideau -->
        <div class="code" aria-hidden="true">
          <div
            v-for="([open, value, close], i) in lines"
            :key="i"
            class="line"
            :class="{ 'is-dark': step === 1 && i >= lit, 'is-lit': step === 1 && i < lit }"
          >
            {{ open
            }}<b v-if="value === 'count'"><span class="many">3</span><span class="few">2</span></b
            ><b v-else-if="value">{{ value }}</b
            >{{ close }}
          </div>
          <span class="caret"></span>
        </div>
      </div>

      <div class="after" :class="{ 'is-visible': step === 3 }">
        <p aria-live="polite">{{ step === 3 ? t('try.done', { brand: shown }) : '\u00a0' }}</p>
        <a class="btn btn-primary" href="#contact" @click.prevent="goOn">{{ t('try.continue') }}</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.try {
  overflow: hidden;
  padding-block: 56px 48px;
}

.inner {
  max-width: 940px;
  margin-inline: auto;
}

h2 {
  color: var(--color-green);
  font-size: clamp(27px, 8vw, 32px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
  text-align: center;
}

.intro {
  margin: 12px 0 24px;
  color: var(--color-ink-soft);
  text-align: center;
}

/* ---------- Type de site : une pastille glisse sous le choix ---------- */
.types {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  max-width: 420px;
  margin: 0 auto 14px;
  padding: 5px;
  border-radius: 999px;
  background: var(--color-green-pale);
}

.types-pill {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 5px;
  width: calc((100% - 10px) / 3);
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 6px 14px -8px rgb(30 43 33 / 0.5);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 0.45s var(--ease-spring);
}

.types label {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 46px;
  border-radius: 999px;
  color: var(--color-ink-soft);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}

.types label:hover,
.types label:has(:checked) {
  color: var(--color-green);
}

.types label:has(:focus-visible) {
  outline: 2px solid var(--color-green);
  outline-offset: 2px;
}

/* ---------- Champ ---------- */
.brand {
  display: flex;
  gap: 8px;
  max-width: 520px;
  margin: 0 auto 34px;
  padding: 6px;
  border: 1.5px solid var(--color-field);
  border-radius: 999px;
  background: #fff;
}

.brand:focus-within {
  border-color: var(--color-green);
  box-shadow: var(--focus-ring);
}

.brand input {
  flex: 1;
  min-width: 0;
  padding: 0 4px 0 14px;
  outline: 0;
  font-size: 16px;
  font-weight: 600;
}

.brand input::placeholder {
  color: var(--color-ink-soft);
  opacity: 1;
}

.brand .btn {
  min-height: 48px;
  padding-inline: 18px;
}

/* ---------- Fenêtre ---------- */
.stage {
  position: relative;
  height: 508px;
  overflow: hidden;
  border: 1px solid #dedacd;
  border-radius: 18px;
  background: #fff;
  box-shadow: var(--shadow-deep);
  transform: rotate(-1.4deg);
  transition: transform 0.8s var(--ease-spring);
}

.step-2,
.step-3 {
  transform: none;
}

.bar {
  display: flex;
  align-items: center;
  height: 42px;
  padding: 0 16px;
  border-bottom: 1px solid var(--color-line);
  background: #f7f5ef;
}

.dots {
  display: flex;
  gap: 7px;
}

.dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #cfcbbe;
}

.bar-name {
  flex: 1;
  overflow: hidden;
  padding: 0 44px 0 8px;
  color: var(--color-ink-soft);
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- Code ---------- */
.code {
  position: absolute;
  inset: 42px 0 0;
  padding: 24px 18px;
  background: var(--color-code);
  clip-path: inset(0);
  color: var(--color-code-text);
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 2.2;
  transition: clip-path 0.75s cubic-bezier(0.7, 0, 0.2, 1);
}

.step-2 .code,
.step-3 .code {
  clip-path: inset(0 0 100% 0);
  pointer-events: none;
}

.line {
  overflow: hidden;
  opacity: 0.8;
  text-overflow: ellipsis;
  white-space: pre;
  transition: opacity 0.15s;
}

.line b {
  color: var(--color-code-value);
  font-weight: 400;
}

.line.is-dark {
  opacity: 0.12;
}

.line.is-lit {
  opacity: 1;
}

.many {
  display: none;
}

.caret {
  display: inline-block;
  width: 9px;
  height: 18px;
  margin-top: 8px;
  background: #9db59a;
  animation: blink 1.1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

/* ---------- Boutique ---------- */
.shop {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 16px;
}

/* Un bloc arrive en gris, puis le gris s'efface. */
.block {
  --delay: 0.08s;
  position: relative;
  border-radius: 14px;
  opacity: 0;
  transform: translateY(26px) scale(0.96);
  transition:
    opacity 0.4s var(--delay),
    transform 0.55s cubic-bezier(0.2, 1.2, 0.4, 1) var(--delay);
}

.block::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  background: #e4e1d7;
  pointer-events: none;
  transition: opacity 0.55s var(--delay);
}

.step-2 .block,
.step-3 .block {
  opacity: 1;
  transform: none;
}

.step-3 .block::after {
  opacity: 0;
}

.shop-hero {
  --delay: 0.18s;
}

.product {
  --delay: 0.28s;
}

.product:nth-child(2) {
  --delay: 0.38s;
}

.product:nth-child(3) {
  --delay: 0.48s;
  display: none;
}

.shop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 40px;
  border-radius: 10px;
  font-size: 14px;
}

.shop-name {
  overflow: hidden;
  min-width: 0;
  color: var(--deep);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shop-menu {
  display: none;
}

.shop-cart {
  flex: none;
  font-weight: 700;
}

.shop-write {
  flex: none;
  min-height: 44px;
  padding: 0 14px;
  color: var(--deep);
  font-weight: 700;
}

.shop-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 186px;
  padding: 0 20px;
  border-radius: 18px;
  background: var(--deep);
  color: #fff;
}

.shop-hero p {
  font-size: 20px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.discover {
  display: inline-block;
  margin-top: 14px;
  padding: 8px 15px;
  border-radius: 999px;
  background: #fff;
  color: var(--deep);
  font-size: 13px;
  font-weight: 700;
}

.disc,
.thumb {
  display: grid;
  flex: none;
  place-items: center;
  background: var(--pale);
}

.disc {
  width: 92px;
  height: 92px;
  border-radius: 50%;
}

.shop svg {
  width: 62px;
  fill: var(--deep);
}

.shop .handle {
  fill: none;
  stroke: var(--deep);
  stroke-width: 5;
}

.shop-products {
  display: flex;
  gap: 12px;
}

.product {
  flex: 1 1 0;
  min-width: 0;
}

.thumb {
  height: 104px;
  border-radius: 14px;
}

.product-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 8px 2px 0;
  font-size: 13px;
  line-height: 1.35;
}

.product-foot strong {
  display: block;
  font-weight: 700;
}

.product-foot span span {
  color: var(--color-ink-soft);
}

.product-foot button {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--deep);
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  transition: transform 0.15s;
}

.product-foot button:active {
  transform: scale(0.88);
}

/* ---------- Suite ---------- */
.after {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin-top: 26px;
  visibility: hidden;
  opacity: 0;
  text-align: center;
  transform: translateY(12px);
}

.after.is-visible {
  visibility: visible;
  opacity: 1;
  transform: none;
  transition:
    opacity 0.4s 0.5s,
    transform 0.4s 0.5s;
}

.after p {
  text-wrap: balance;
  color: #2b3a2f;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.after .btn {
  width: 100%;
  min-height: 52px;
  padding-inline: 28px;
}

@media (min-width: 640px) {
  .try {
    padding-block: 88px 72px;
  }

  h2 {
    font-size: clamp(44px, 6vw, 56px);
    line-height: 1.08;
  }

  .intro {
    margin: 14px 0 30px;
    font-size: 18px;
  }

  .brand {
    margin-bottom: 48px;
  }

  .brand input {
    padding-inline: 20px 8px;
    font-size: 17px;
  }

  .brand .btn {
    padding-inline: 22px;
  }

  .stage {
    height: 540px;
    border-radius: 20px;
  }

  .code {
    padding: 34px 40px;
    font-size: 17px;
    line-height: 2.05;
  }

  .many {
    display: inline;
  }

  .few {
    display: none;
  }

  .shop {
    gap: 18px;
    padding: 18px 28px;
  }

  .shop-name {
    font-size: 22px;
  }

  .shop-menu {
    display: flex;
    flex: none;
    gap: 26px;
    color: var(--color-ink-soft);
    font-weight: 600;
  }

  .shop-hero {
    height: 196px;
    padding-inline: 44px;
  }

  .shop-hero p {
    font-size: 34px;
    line-height: 1.12;
  }

  .discover {
    margin-top: 18px;
    padding: 10px 20px;
    font-size: 14px;
  }

  .disc {
    width: 150px;
    height: 150px;
  }

  .disc svg {
    width: 96px;
  }

  .shop-products {
    gap: 18px;
  }

  .product:nth-child(3) {
    display: block;
  }

  .thumb {
    height: 118px;
  }

  .thumb svg {
    width: 74px;
  }

  .product-foot {
    font-size: 14px;
  }

  .after {
    flex-flow: row wrap;
    justify-content: center;
    gap: 14px 22px;
    margin-top: 32px;
  }

  .after p {
    font-size: 17px;
  }

  .after .btn {
    width: auto;
  }
}
</style>
