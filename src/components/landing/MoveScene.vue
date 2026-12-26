<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { siShopify } from 'simple-icons'
import { usePlayOnView } from '../../composables/usePlayOnView.js'

/** Une boutique qui déménage : les produits quittent WooCommerce et se rangent dans Shopify. */
const SHAPES = [
  'M38 18h24v14l10 14v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V46l10-14z',
  'M38 22h24v6.5a30 30 0 1 1-24 0z',
  'M34 20l-20 14 10 16 8-5v39h36V45l8 5 10-16-20-14c-4 10-28 10-32 0z',
]
const TILES = Array.from({ length: 6 }, (_, i) => ({
  shape: SHAPES[i % 3],
  col: i % 3,
  row: Math.floor(i / 3),
}))
/** Ce qui suit les produits, une fois arrivés. */
const CHECKS = ['products', 'reviews', 'urls']

const { t } = useI18n()
const root = ref(null)
const moved = ref(0)
const checked = ref(0)
const isDone = computed(() => checked.value === CHECKS.length)

const { play } = usePlayOnView(
  root,
  (after) => {
    moved.value = 0
    checked.value = 0
    TILES.forEach((_, i) => after(900 + i * 260, () => (moved.value = i + 1)))
    CHECKS.forEach((_, i) => after(2950 + i * 330, () => (checked.value = i + 1)))
  },
  () => {
    moved.value = TILES.length
    checked.value = CHECKS.length
  },
)
</script>

<template>
  <div ref="root" class="scene">
    <div class="board" role="img" :aria-label="t('landing.move.label')">
      <div class="window old">
        <div class="bar">WooCommerce</div>
        <span v-for="n in 6" :key="n" class="slot"></span>
      </div>
      <div class="window new" :class="{ 'is-done': isDone }">
        <div class="bar">
          <svg viewBox="0 0 24 24"><path :d="siShopify.path" /></svg>Shopify
        </div>
        <span class="banner"></span>
      </div>
      <span
        v-for="(tile, i) in TILES"
        :key="i"
        class="tile"
        :class="{ 'is-moved': i < moved }"
        :style="{ '--col': tile.col, '--row': tile.row }"
      >
        <svg viewBox="0 0 100 100"><path :d="tile.shape" /></svg>
      </span>
    </div>

    <div class="foot">
      <ul class="checks">
        <li v-for="(id, i) in CHECKS" :key="id" :class="{ 'is-on': i < checked }">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          {{ t(`landing.move.checks.${id}`) }}
        </li>
      </ul>
      <button type="button" class="replay" @click="play">{{ t('landing.move.replay') }}</button>
    </div>
  </div>
</template>

<style scoped>
.scene {
  container-type: inline-size;
}

.board {
  position: relative;
  height: 78cqw;
}

.window {
  position: absolute;
  overflow: hidden;
  border: 1px solid #dedacd;
  border-radius: 3cqw;
  background: #fff;
}

.old {
  top: 0;
  left: 0;
  width: 58cqw;
  height: 44cqw;
  background: #f1efe7;
  box-shadow: var(--shadow-soft);
  transform: rotate(-3deg);
}

.new {
  right: 0;
  bottom: 0;
  width: 68cqw;
  height: 52cqw;
  box-shadow: var(--shadow-deep);
  transform: rotate(1.6deg);
  transition: transform 0.8s var(--ease-spring);
}

/* Tout est rangé : la nouvelle boutique se redresse. */
.new.is-done {
  transform: none;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.4cqw;
  height: 8cqw;
  border-bottom: 1px solid var(--color-line);
  background: #f7f5ef;
  color: var(--color-ink-soft);
  font-size: max(12px, 2.7cqw);
  font-weight: 700;
}

.bar svg {
  width: 4.6cqw;
  fill: #5e8e3e;
}

/* Les places laissées vides par les produits partis. */
.old {
  display: grid;
  grid-template: 8cqw repeat(2, 13.4cqw) / repeat(3, 15cqw);
  gap: 2cqw;
  justify-content: center;
}

.old .bar {
  grid-column: 1 / -1;
  margin-inline: -4cqw;
}

.slot {
  border: 1.5px dashed #cfcbbe;
  border-radius: 2.2cqw;
}

.banner {
  display: block;
  height: 7cqw;
  margin: 2.4cqw 3cqw;
  border-radius: 1.6cqw;
  background: var(--color-green);
}

/* Une case de chaque côté : départ dans l'ancienne fenêtre, arrivée dans la nouvelle. */
.tile {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 15cqw;
  height: 13.4cqw;
  border-radius: 2.2cqw;
  background: #dcd9ce;
  transform: translate(
      calc(3.6cqw + var(--col) * 17cqw),
      calc(11cqw + var(--row) * 15.4cqw - var(--col) * 0.9cqw)
    )
    rotate(-3deg);
  transition:
    transform 0.85s var(--ease-spring),
    background-color 0.5s 0.2s,
    box-shadow 0.4s;
}

.tile.is-moved {
  background: var(--color-green-pale);
  transform: translate(calc(35.4cqw + var(--col) * 21cqw), calc(46.6cqw + var(--row) * 15.2cqw));
  width: 19cqw;
}

.tile svg {
  width: 9cqw;
  fill: #a3a196;
  transition: fill 0.5s 0.2s;
}

.tile.is-moved svg {
  fill: var(--color-green);
}

.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 14px;
  margin-top: 20px;
}

.checks {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.checks li {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 13px 6px 8px;
  border-radius: 999px;
  background: #fff;
  color: var(--color-ink-soft);
  font-size: 13px;
  font-weight: 700;
  transition:
    background-color 0.3s,
    color 0.3s,
    scale 0.5s var(--ease-spring);
}

.checks .is-on {
  background: var(--color-green);
  color: #fff;
  scale: 1.03;
}

.checks svg {
  width: 16px;
  fill: none;
  stroke: #c9d6c5;
  stroke-width: 3.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.checks .is-on svg {
  stroke: #fff;
}

.replay {
  min-height: 44px;
  color: var(--color-green);
  font-size: 14px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
