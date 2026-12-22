<script setup>
import { useI18n } from 'vue-i18n'
import { siShopify, siWordpress } from 'simple-icons'

/** Contenu des deux cartes de la hero, partagé entre le bureau et le mobile. */
defineProps({
  card: { type: String, required: true }, // 'stores' | 'project'
  /** Fait apparaître les logos un à un. */
  play: { type: Boolean, default: true },
})

const { t } = useI18n()

/** Logos officiels (simple-icons), dans leurs couleurs d'origine. Le premier est devant. */
const logos = [siShopify, siWordpress]
</script>

<template>
  <span class="content" :class="{ play }">
    <span
      v-if="card === 'stores'"
      class="logos"
      role="img"
      :aria-label="t('hero.cards.stores.logos')"
    >
      <span v-for="logo in logos" :key="logo.slug" class="logo">
        <svg viewBox="0 0 24 24" :fill="`#${logo.hex}`" aria-hidden="true">
          <path :d="logo.path" />
        </svg>
      </span>
      <!-- Applications internes : une fenêtre d'outil de gestion -->
      <span class="logo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="1" y="2" width="22" height="20" rx="4.5" fill="var(--color-green)" />
          <path
            d="M5 6.500h4M12.500 6.500H19M5 11h4M5 14.500h4M5 18h4M13 18v-3.500M16 18v-7M19 18v-5"
            fill="none"
            stroke="#fff"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      </span>
    </span>
    <span v-else class="available"
      ><span aria-hidden="true"></span>{{ t('hero.cards.available') }}</span
    >
    <span class="name">{{ t(`hero.cards.${card}.title`) }}</span>
    <span class="text">{{ t(`hero.cards.${card}.text`) }}</span>
  </span>
</template>

<style scoped>
.content {
  --tile: 34px;
  display: block;
  text-align: left;
}

.logos {
  display: flex;
  margin-bottom: 14px;
}

.logo {
  display: grid;
  place-items: center;
  width: var(--tile);
  height: var(--tile);
  border: 1px solid #efece2;
  border-radius: 28%;
  background: #fff;
  box-shadow: 0 5px 12px -5px rgb(30 43 33 / 0.35);
}

/*
 * Les logos arrivent un à un (`--start` : départ, fixé par la carte), puis suivent la souris, chacun
 * à sa profondeur (`--mx`, `--my`, posés par la hero). Au survol de la carte, ils s'écartent.
 */
.logo {
  --depth: 1;
  --spread: 0px;
  transform: translate(
      calc(var(--mx, 0) * var(--depth) * 5px + var(--spread)),
      calc(var(--my, 0) * var(--depth) * 4px)
    )
    rotate(calc(var(--mx, 0) * var(--depth) * 3deg));
  transition: transform 0.35s var(--ease-spring);
}

.play .logo {
  animation: logo-pop 0.55s cubic-bezier(0.3, 1.6, 0.5, 1) var(--start, 0.15s) backwards;
}

.play .logo:nth-child(2) {
  animation-delay: calc(var(--start, 0.15s) + 0.16s);
}

.play .logo:nth-child(3) {
  animation-delay: calc(var(--start, 0.15s) + 0.32s);
}

@keyframes logo-pop {
  from {
    opacity: 0;
    scale: 0.2;
    rotate: -35deg;
    translate: 0 14px;
  }
}

/* Assez peu recouverts pour que les trois restent reconnaissables. */
.logo + .logo {
  margin-left: calc(var(--tile) * -0.2);
}

.logo:nth-child(1) {
  --depth: 1.6;
  position: relative;
  z-index: 2;
}

.logo:nth-child(2) {
  position: relative;
  z-index: 1;
}

.logo svg {
  width: 60%;
}

.available {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  color: var(--color-green);
  font-size: 13px;
  font-weight: 700;
}

.available span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-green-soft);
}

.name {
  display: block;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.25;
  text-wrap: balance;
}

.text {
  display: block;
  margin-top: 6px;
  color: var(--color-ink-soft);
  font-size: 13px;
  line-height: 1.45;
}

@media (hover: hover) {
  .content:hover .logo:nth-child(2) {
    --spread: 9px;
  }

  .content:hover .logo:nth-child(3) {
    --spread: 18px;
  }
}

.available span {
  position: relative;
}

.available span::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: inherit;
  animation: beat 2.2s ease-out infinite;
}

@keyframes beat {
  60%,
  to {
    opacity: 0;
    transform: scale(2.6);
  }
}

@media (min-width: 768px) {
  .content {
    --tile: 42px;
  }

  .logos,
  .available {
    margin-bottom: 20px;
  }

  .name {
    font-size: 18px;
  }

  .text {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.5;
  }
}
</style>
