<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayOnView } from '../../composables/usePlayOnView.js'

/** Une petite boutique à parcourir : accueil, page produit et panier. Produits d'exemple. */
const PRODUCTS = [
  {
    id: 'essential',
    price: 29,
    shape: 'M38 18h24v14l10 14v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V46l10-14z',
  },
  { id: 'classic', price: 45, shape: 'M38 22h24v6.5a30 30 0 1 1-24 0z' },
  { id: 'signature', price: 79, shape: 'M24 42h52l-6 46H30z M38 42c0-24 24-24 24 0', bag: true },
]
const VIEWS = ['home', 'product', 'cart']

const { t, tm, rt } = useI18n()
const root = ref(null)
const view = ref('home')
const chosen = ref(PRODUCTS[1])
const size = ref('M')
const cart = ref([])
const total = computed(() => cart.value.reduce((sum, { price }) => sum + price, 0))
const euros = (amount) => t('try.shop.price', { amount })
const name = ({ id }) => t(`try.shop.${id}`)

const addToCart = () => {
  if (!cart.value.includes(chosen.value)) cart.value = [...cart.value, chosen.value]
  view.value = 'cart'
}

/** Une visite guidée, interrompue dès que le visiteur prend la main. */
const { stop } = usePlayOnView(
  root,
  (after) => {
    after(2200, () => (view.value = 'product'))
    after(4400, addToCart)
    after(6800, () => (view.value = 'home'))
  },
  () => {},
)

const open = (product) => {
  chosen.value = product
  view.value = 'product'
}
</script>

<template>
  <div ref="root" @pointerdown="stop" @keydown="stop">
    <div class="window">
      <div class="bar">
        <span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>
        <span>{{ t('landing.store.name') }}</span>
      </div>

      <div class="shop">
        <div class="head">
          <strong>{{ t('landing.store.name') }}</strong>
          <span class="menu" aria-hidden="true"
            ><span v-for="item in tm('try.demo.store.menu')" :key="rt(item)">{{
              rt(item)
            }}</span></span
          >
          <span>{{ t('try.shop.cart', { count: cart.length }) }}</span>
        </div>

        <Transition name="view" mode="out-in">
          <div v-if="view === 'home'" key="home" class="view home">
            <div class="banner">
              <p>{{ t('try.demo.store.line1') }}<br />{{ t('try.demo.store.line2') }}</p>
              <span class="disc" aria-hidden="true">
                <svg viewBox="0 0 100 100"><path :d="PRODUCTS[2].shape" class="bag" /></svg>
              </span>
            </div>
            <ul class="products">
              <li v-for="(product, i) in PRODUCTS" :key="product.id" :style="{ '--i': i }">
                <button type="button" @click="open(product)">
                  <span class="thumb" aria-hidden="true">
                    <svg viewBox="0 0 100 100">
                      <path :d="product.shape" :class="{ bag: product.bag }" />
                    </svg>
                  </span>
                  <strong>{{ name(product) }}</strong>
                  <span>{{ euros(product.price) }}</span>
                </button>
              </li>
            </ul>
          </div>

          <div v-else-if="view === 'product'" key="product" class="view product">
            <span class="photo" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <path :d="chosen.shape" :class="{ bag: chosen.bag }" />
              </svg>
            </span>
            <div class="info">
              <p class="name">{{ name(chosen) }}</p>
              <p>{{ euros(chosen.price) }}</p>
              <div class="sizes" role="group" :aria-label="t('landing.store.size')">
                <button
                  v-for="item in ['S', 'M', 'L']"
                  :key="item"
                  type="button"
                  :aria-pressed="size === item"
                  @click="size = item"
                >
                  {{ item }}
                </button>
              </div>
              <button type="button" class="cta" @click="addToCart">
                {{ t('landing.store.add') }}
              </button>
            </div>
          </div>

          <div v-else key="cart" class="view cart">
            <p class="name">{{ t(cart.length ? 'landing.store.cart' : 'landing.store.empty') }}</p>
            <ul>
              <li v-for="(product, i) in cart" :key="product.id" :style="{ '--i': i }">
                <span class="thumb" aria-hidden="true">
                  <svg viewBox="0 0 100 100">
                    <path :d="product.shape" :class="{ bag: product.bag }" />
                  </svg>
                </span>
                <strong>{{ name(product) }}</strong>
                <span>{{ euros(product.price) }}</span>
              </li>
            </ul>
            <p v-if="cart.length" class="total">
              <span>{{ t('landing.store.total') }}</span
              ><strong>{{ euros(total) }}</strong>
            </p>
            <button v-else type="button" class="cta" @click="view = 'home'">
              {{ t('landing.store.browse') }}
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <fieldset class="views" :style="{ '--i': VIEWS.indexOf(view) }">
      <legend class="sr-only">{{ t('landing.store.choose') }}</legend>
      <span aria-hidden="true" class="pill"></span>
      <label v-for="id in VIEWS" :key="id">
        <input v-model="view" type="radio" name="store-view" :value="id" class="sr-only" />
        <span>{{ t(`landing.store.views.${id}`) }}</span>
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.window {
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

.shop {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  height: 392px;
  padding: 0 18px 18px;
}

.head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 52px;
  font-size: 14px;
  font-weight: 700;
}

.head strong {
  color: var(--color-green);
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.menu {
  display: none;
  gap: 20px;
  color: var(--color-ink-soft);
  font-weight: 600;
}

.view {
  flex: 1;
  min-height: 0;
}

svg {
  width: 62%;
  fill: var(--color-green);
}

.bag {
  stroke: var(--color-green);
  stroke-width: 5;
}

.thumb,
.photo,
.disc {
  display: grid;
  place-items: center;
  background: var(--color-green-pale);
}

.name {
  color: var(--color-green);
  font-size: 24px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.cta {
  min-height: 48px;
  padding: 0 22px;
  border-radius: 999px;
  background: var(--color-green);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  transition: scale 0.3s var(--ease-spring);
}

.cta:hover {
  scale: 1.04;
}

.cta:active {
  scale: 0.95;
}

/* ---------- Accueil ---------- */
.home {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 14px;
}

.banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-radius: 18px;
  background: var(--color-green);
  color: #fff;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.disc {
  flex: none;
  width: 92px;
  height: 92px;
  border-radius: 50%;
}

.products {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.products button {
  display: grid;
  width: 100%;
  font-size: 13px;
  line-height: 1.4;
  text-align: left;
}

.products button > span:last-child {
  color: var(--color-ink-soft);
}

.products .thumb {
  height: 96px;
  margin-bottom: 8px;
  border-radius: 14px;
  transition: background-color 0.25s;
}

.products svg {
  width: 56px;
  transition: scale 0.4s var(--ease-spring);
}

.products button:hover .thumb {
  background: #d3e0cc;
}

.products button:hover svg {
  scale: 1.16;
}

/* ---------- Produit ---------- */
.product {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 18px;
}

.photo {
  height: 100%;
  border-radius: 18px;
}

.photo svg {
  width: min(70%, 170px);
}

.info {
  display: grid;
  gap: 14px;
  justify-items: start;
}

.info .cta {
  padding-inline: 16px;
  font-size: 14px;
}

.sizes {
  display: flex;
  gap: 6px;
}

.sizes button {
  width: 44px;
  height: 44px;
  border: 1.5px solid var(--color-field);
  border-radius: 50%;
  font-size: 14px;
  font-weight: 700;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.sizes [aria-pressed='true'] {
  border-color: var(--color-green);
  background: var(--color-green);
  color: #fff;
}

/* ---------- Panier ---------- */
.cart {
  padding-top: 8px;
}

.cart ul {
  display: grid;
  gap: 12px;
  margin: 16px 0;
}

.cart li {
  display: flex;
  align-items: center;
  gap: 14px;
}

.cart li strong {
  flex: 1;
}

.cart .thumb {
  width: 60px;
  height: 60px;
  border-radius: 14px;
}

.total {
  display: flex;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--color-line);
}

/* ---------- D'une page à l'autre ---------- */
.view-enter-active {
  transition:
    opacity 0.25s,
    transform 0.5s var(--ease-spring);
}

.view-leave-active {
  transition: opacity 0.12s;
}

.view-enter-from {
  opacity: 0;
  transform: translateY(26px) scale(0.97);
}

.view-leave-to {
  opacity: 0;
}

/* ---------- Choix de la page ---------- */
.views {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  max-width: 340px;
  margin: 22px auto 0;
  padding: 5px;
  border-radius: 999px;
  background: var(--color-green-pale);
}

.pill {
  position: absolute;
  inset: 5px auto 5px 5px;
  width: calc((100% - 10px) / 3);
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 6px 14px -8px rgb(30 43 33 / 0.5);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 0.45s var(--ease-spring);
}

.views label {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 44px;
  border-radius: 999px;
  color: var(--color-ink-soft);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}

.views label:hover,
.views label:has(:checked) {
  color: var(--color-green);
}

.views label:has(:focus-visible) {
  outline: 2px solid var(--color-green);
  outline-offset: 2px;
}

@container (min-width: 460px) {
  .menu {
    display: flex;
  }

  .banner {
    padding-inline: 34px;
    font-size: 28px;
  }

  .disc {
    width: 116px;
    height: 116px;
  }

  .product {
    gap: 32px;
  }

  .name {
    font-size: 30px;
  }
}
</style>
