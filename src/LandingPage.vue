<script setup>
import { provide } from 'vue'
import { useI18n } from 'vue-i18n'
import GlideList from './components/GlideList.vue'
import HeroCardContent from './components/HeroCardContent.vue'
import IconCard from './components/IconCard.vue'
import SiteHeader from './components/SiteHeader.vue'
import CaseStudy from './components/landing/CaseStudy.vue'
import CodeWindow from './components/landing/CodeWindow.vue'
import DeviceScene from './components/landing/DeviceScene.vue'
import EditorScene from './components/landing/EditorScene.vue'
import MoveScene from './components/landing/MoveScene.vue'
import StoreScene from './components/landing/StoreScene.vue'
import ContactSection from './components/section/ContactSection.vue'
import SiteFooter from './components/section/FooterSection.vue'
import ProjectsSection from './components/section/ProjectsSection.vue'
import TryItSection from './components/section/TryItSection.vue'
import { landingPath, landingPaths, landingsIn } from './landing.js'
import { LOCALE_PATHS } from './i18n.js'
import { navigateTo } from './navigation.js'
import { PROJECTS } from './projects.js'

/** Une page de service, avec les mêmes éléments que l'accueil. Textes : `landing.js`. */
const props = defineProps({
  page: { type: Object, required: true },
})

const { t } = useI18n()
const homePath = LOCALE_PATHS[props.page.locale]
provide('localePaths', landingPaths(props.page))

const SCENES = { store: StoreScene, move: MoveScene, device: DeviceScene }

/** Les réalisations de la page si elle en a, sinon celles de l'accueil. */
const workLink = props.page.blocks.some(({ type }) => type === 'projects' || type === 'case')
  ? {
      href: '#projects',
      onClick: (event) => {
        event.preventDefault()
        navigateTo('projects')
      },
    }
  : { href: `${homePath}#projects` }

const others = landingsIn(props.page.locale).filter(({ slug }) => slug !== props.page.slug)

/** En français, espace insécable avant la ponctuation double. */
const fr = (text) => (props.page.locale !== 'fr' ? text : text.replace(/ ([?:;!»])/g, '\u00a0$1'))

const faq = props.page.faq.map(([title, text], i) => ({
  id: `q${i}`,
  title: fr(title),
  text: fr(text),
}))
</script>

<template>
  <a href="#main" class="skip-link">{{ t('a11y.skipToContent') }}</a>
  <SiteHeader :home="false" />

  <main id="main" tabindex="-1">
    <section id="hero" class="hero">
      <div class="wrap hero-grid">
        <div>
          <nav :aria-label="t('landing.breadcrumb')" class="crumbs">
            <a :href="homePath" class="text-link">{{ t('nav.hero') }}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ page.nav }}</span>
          </nav>
          <h1>{{ page.h1 }}</h1>
          <p class="lead">{{ fr(page.intro) }}</p>
          <div class="actions">
            <a class="btn btn-primary" href="#contact" @click.prevent="navigateTo('contact')">{{
              t('nav.start')
            }}</a>
            <a class="btn btn-secondary" v-bind="workLink">{{ t('hero.seeWork') }}</a>
          </div>
        </div>

        <div v-tilt class="stage">
          <div class="scene-in"><component :is="SCENES[page.scene]" class="scene" /></div>
        </div>
      </div>
    </section>

    <template v-for="(block, i) in page.blocks" :key="i">
      <section v-if="block.type === 'cards'" class="section bg-sand">
        <div class="wrap">
          <p v-reveal class="eyebrow">{{ fr(block.eyebrow) }}</p>
          <h2 v-reveal class="title">{{ block.title }}</h2>
          <ul class="cards" :class="{ 'is-pairs': block.items.length === 4 }">
            <li
              v-for="([icon, title, text], n) in block.items"
              :key="title"
              v-reveal="{ from: 'deal', delay: (n % 3) * 120 }"
            >
              <IconCard class="icon-card" :icon="icon" :title="title" :text="fr(text)" />
            </li>
            <!-- La carte de l'accueil, pour finir la rangée -->
            <li v-if="block.items.length === 5" v-reveal="{ from: 'deal', delay: 240 }">
              <a class="card ask" href="#contact" @click.prevent="navigateTo('contact')">
                <HeroCardContent card="project" />
              </a>
            </li>
          </ul>
        </div>
      </section>

      <ProjectsSection
        v-else-if="block.type === 'projects'"
        :class="{ 'bg-sand': block.sand }"
        :ids="block.ids"
        :subtitle="block.subtitle"
        :notes="block.notes"
      />

      <CaseStudy
        v-else-if="block.type === 'case'"
        :project="PROJECTS.find(({ id }) => id === block.id)"
        :text="block.text"
      />

      <section
        v-else-if="block.type === 'code' || block.type === 'editor'"
        class="section"
        :class="{ 'bg-sand': block.type === 'editor' }"
      >
        <div class="wrap split">
          <div v-reveal>
            <h2 class="title">{{ block.title }}</h2>
            <p v-for="text in block.paragraphs" :key="text" class="text">{{ fr(text) }}</p>
          </div>
          <div v-reveal="{ from: 'right' }">
            <EditorScene v-if="block.type === 'editor'" />
            <CodeWindow v-else :title="block.file" :lines="block.lines" />
          </div>
        </div>
      </section>

      <TryItSection v-else-if="block.type === 'try'" initial="showcase" />
    </template>

    <section class="section">
      <div class="wrap faq">
        <div v-reveal>
          <h2 class="title">{{ t('landing.faq') }}</h2>
          <p class="also">{{ t('landing.also') }}</p>
          <ul>
            <li v-for="other in others" :key="other.slug">
              <a :href="landingPath(other)">{{ other.nav }} <span aria-hidden="true">→</span></a>
            </li>
          </ul>
        </div>
        <GlideList v-slot="{ item }" v-reveal="{ delay: 120 }" name="faq" :items="faq">
          <p class="answer">{{ item.text }}</p>
        </GlideList>
      </div>
    </section>

    <ContactSection :need="page.need" />
  </main>

  <SiteFooter :home="false" />
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: 8px;
  top: 8px;
  z-index: 50;
  padding: 12px 18px;
  border-radius: 999px;
  background: var(--color-green);
  color: #fff;
  font-weight: 700;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

main {
  outline: 0;
}

/* ---------- Haut de page : le texte, et un objet à manipuler ---------- */
.hero {
  overflow-x: clip;
  padding: calc(var(--header-h) + 16px) var(--gutter) 56px;
  background: radial-gradient(ellipse at 70% 340px, #e9efe3 0%, var(--color-paper) 70%);
}

.hero-grid {
  display: grid;
  gap: 40px;
}

.hero-grid > * {
  min-width: 0;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 8px;
  color: var(--color-ink-soft);
  font-size: 14px;
  font-weight: 600;
}

.crumbs a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}

h1 {
  margin-top: 6px;
  color: var(--color-green);
  font-size: clamp(38px, 10.5vw, 46px);
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.03em;
}

.lead {
  margin-top: 18px;
  color: #2b3a2f;
  font-size: 17px;
  line-height: 1.65;
}

.actions {
  display: grid;
  gap: 12px;
  margin-top: 26px;
}

.stage {
  position: relative;
}

/* La scène arrive comme les cartes de l'accueil, puis suit la souris. */
.scene-in {
  animation: scene-in 0.9s cubic-bezier(0.3, 1.2, 0.5, 1) 0.1s backwards;
}

.scene {
  transform: perspective(1200px) rotateX(calc(var(--ty, 0) * -2deg))
    rotateY(calc(var(--tx, 0) * 3deg));
  transition: transform 0.4s var(--ease-out);
}

@keyframes scene-in {
  from {
    opacity: 0;
    transform: translateY(70px) rotate(3deg) scale(0.92);
  }
}

/* ---------- Cartes posées sur la table ---------- */
.cards {
  display: grid;
  gap: 16px;
  margin-top: 28px;
}

.cards li {
  --r: -1.4deg;
}

.cards li:nth-child(3n + 2) {
  --r: 1.2deg;
}

.cards li:nth-child(3n) {
  --r: -0.8deg;
}

.icon-card,
.ask {
  height: 100%;
}

.ask {
  display: block;
  padding: 22px 24px;
  box-shadow: var(--shadow-soft);
  rotate: 2deg;
  transition:
    rotate 0.4s var(--ease-out),
    scale 0.35s var(--ease-spring),
    border-color 0.2s;
}

@media (hover: hover) {
  .ask:hover {
    border-color: var(--color-green);
    rotate: 0deg;
    scale: 1.03;
  }
}

/* ---------- Texte et code ---------- */
.split,
.faq {
  display: grid;
  gap: 32px;
}

.split > *,
.faq > * {
  min-width: 0;
}

.text {
  margin-top: 14px;
  color: var(--color-ink-soft);
  font-size: 16px;
  line-height: 1.65;
}

/* ---------- Questions ---------- */
.also {
  margin-top: 22px;
  color: var(--color-ink-soft);
  font-size: 15px;
}

.faq li a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  color: var(--color-green);
  font-weight: 700;
}

.faq li a span {
  transition: transform 0.35s var(--ease-spring);
}

.faq li a:hover span {
  transform: translateX(5px);
}

.answer {
  max-width: 560px;
  font-size: 16px;
  line-height: 1.6;
}

.is-ready .answer {
  animation: answer-in 0.5s var(--ease-spring) 0.2s backwards;
}

@keyframes answer-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

@media (min-width: 640px) {
  .actions {
    display: flex;
  }

  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 900px) {
  .hero {
    display: grid;
    align-items: center;
    min-height: min(100svh, 820px);
    padding-block: calc(var(--header-h) + 24px) 64px;
  }

  .hero-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    align-items: center;
    gap: 64px;
    width: 100%;
  }

  h1 {
    font-size: clamp(44px, 4.6vw, 58px);
  }

  .lead {
    font-size: 18px;
  }

  .cards {
    gap: 22px;
    margin-top: 40px;
  }

  .cards:not(.is-pairs) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .split {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
    align-items: center;
    gap: 64px;
  }

  .faq {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.95fr);
    gap: 56px;
  }
}
</style>
