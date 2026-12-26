<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GlideList from '../GlideList.vue'
import { LANDING_BY_SERVICE, landingPath } from '../../landing.js'
import { navigateTo } from '../../navigation.js'

const { t, tm, rt, locale } = useI18n()

const SERVICES = [
  { id: 'store', example: 'Soliferme' },
  { id: 'migration', example: 'Mudaparis' },
  { id: 'sales', example: 'Sàntibé' },
  { id: 'showcase', example: 'Isaac Alpine, Amadal' },
  { id: 'app' },
  { id: 'support', example: 'Soraali' },
]

const TOOLS =
  'Shopify, Liquid, JavaScript, WordPress, WooCommerce, Vue.js, Nuxt, React, Tailwind CSS, PHP, Git.'

const items = computed(() =>
  SERVICES.map((service) => ({ ...service, title: t(`services.items.${service.id}.title`) })),
)
const tools = ref(null)
</script>

<template>
  <section id="services" class="section bg-sand">
    <div class="wrap">
      <div class="layout">
        <div v-reveal>
          <p class="eyebrow">{{ t('services.eyebrow') }}</p>
          <h2 class="title">{{ t('services.title') }}</h2>
          <p class="intro">{{ t('services.intro') }}</p>
          <a class="btn btn-primary start" href="#contact" @click.prevent="navigateTo('contact')">{{
            t('nav.start')
          }}</a>
        </div>

        <GlideList
          v-slot="{ item }"
          v-reveal="{ from: 'up', delay: 120 }"
          name="service"
          :items="items"
          :follow="tools"
        >
          <ul class="tags">
            <li v-for="tag in tm(`services.items.${item.id}.tags`)" :key="rt(tag)">
              {{ rt(tag) }}
            </li>
          </ul>
          <p class="text">{{ t(`services.items.${item.id}.text`) }}</p>
          <div class="foot">
            <a class="btn btn-light" href="#contact" @click.prevent="navigateTo('contact')">{{
              t('services.talk')
            }}</a>
            <!-- Les pages de service n'existent qu'en français. -->
            <a
              v-if="locale === 'fr' && LANDING_BY_SERVICE[item.id]"
              class="page-link text-link"
              :href="landingPath(LANDING_BY_SERVICE[item.id])"
              >{{ LANDING_BY_SERVICE[item.id].nav }}</a
            >
            <p v-if="item.example">{{ t('services.example', { name: item.example }) }}</p>
          </div>
        </GlideList>
      </div>

      <p ref="tools" class="tools">
        <strong>{{ t('services.toolsLabel') }}</strong> {{ TOOLS }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.layout {
  display: grid;
  gap: 24px;
}

.intro {
  margin-top: 12px;
  color: var(--color-ink-soft);
  font-size: 15px;
  line-height: 1.6;
}

.start {
  display: none;
  margin-top: 28px;
}

/* Le contenu arrive en cascade, une fois le fond vert en place. */
.is-ready .panel .tags li,
.is-ready .panel .text,
.is-ready .panel .foot {
  animation: content-in 0.5s var(--ease-spring) var(--d, 0.2s) backwards;
}

.tags li:nth-child(2) {
  --d: 0.26s;
}

.tags li:nth-child(3) {
  --d: 0.32s;
}

.panel .text {
  --d: 0.3s;
}

.panel .foot {
  --d: 0.38s;
}

@keyframes content-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tags li {
  padding: 6px 13px;
  border-radius: 999px;
  background: rgb(255 255 255 / 0.16);
  font-size: 13px;
  font-weight: 600;
}

.text {
  max-width: 560px;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
}

.foot {
  display: grid;
  gap: 12px;
  margin-top: 20px;
  font-size: 14px;
}

.page-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
}

.tools {
  margin-top: 28px;
  color: var(--color-ink-soft);
  font-size: 14px;
  line-height: 1.7;
}

.tools strong {
  color: var(--color-green);
}

@media (min-width: 640px) {
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 24px;
  }
}

@media (min-width: 768px) {
  .intro {
    max-width: 520px;
    font-size: 16px;
  }

  .text {
    font-size: 16px;
  }

  .tools {
    margin-top: 44px;
    padding-top: 22px;
    border-top: 1px solid #dedacd;
    font-size: 15px;
  }
}

@media (min-width: 1000px) {
  .layout {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.95fr);
    gap: 56px;
  }

  .start {
    display: inline-flex;
  }
}
</style>
