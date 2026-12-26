<script setup>
import { useI18n } from 'vue-i18n'
import LogoDevay from './components/LogoDevay.vue'
import ProjectVisual from './components/ProjectVisual.vue'
import SiteFooter from './components/section/FooterSection.vue'
import { LANDINGS, landingPath } from './landing.js'
import { PROJECTS } from './projects.js'

/** Une page de service, en français : textes dans `landing.js`, projets repris de l'accueil. */
const props = defineProps({
  page: { type: Object, required: true },
})

const { t, tm, rt } = useI18n()

const projects = props.page.projects.map((id) => PROJECTS.find((project) => project.id === id))
const others = LANDINGS.filter(({ slug }) => slug !== props.page.slug)

/** Espace insécable avant la ponctuation double. */
const fr = (text) => text.replace(/ ([?:;!»])/g, '\u00a0$1')
</script>

<template>
  <header class="header">
    <div class="wrap bar">
      <a href="/" class="logo" aria-label="DevAy, accueil"><LogoDevay class="logo-image" /></a>
      <a class="btn btn-primary start" href="/#contact">{{ t('nav.start') }}</a>
    </div>
  </header>

  <main id="main">
    <div class="section top">
      <div class="wrap">
        <nav aria-label="Fil d'Ariane" class="crumbs">
          <a href="/" class="text-link">Accueil</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{{ page.nav }}</span>
        </nav>
        <h1>{{ page.h1 }}</h1>
        <p v-for="text in page.intro" :key="text" class="prose lead">{{ fr(text) }}</p>
        <div class="actions">
          <a class="btn btn-primary" href="/#contact">Parler de mon projet</a>
          <a class="btn btn-secondary" href="#realisations">{{ t('hero.seeWork') }}</a>
        </div>
      </div>
    </div>

    <div class="section bg-sand">
      <div class="wrap blocks">
        <section v-for="section in page.sections" :key="section.title" class="block">
          <h2>{{ fr(section.title) }}</h2>
          <div>
            <p v-for="text in section.paragraphs" :key="text" class="prose">{{ fr(text) }}</p>
            <ul v-if="section.list" class="points">
              <li v-for="[name, text] in section.list" :key="name">
                <h3>{{ fr(name) }}</h3>
                <p class="prose">{{ fr(text) }}</p>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>

    <div id="realisations" class="section">
      <div class="wrap">
        <h2 class="title">{{ projects.length > 1 ? 'Réalisations' : 'Réalisation' }}</h2>
        <ul class="projects">
          <li v-for="project in projects" :key="project.id" class="card project">
            <ProjectVisual :project="project" />
            <div>
              <p class="meta">{{ t(`projects.items.${project.id}.meta`) }}</p>
              <h3>{{ t(`projects.items.${project.id}.title`) }}</h3>
              <ul class="details">
                <li v-for="item in tm(`projects.items.${project.id}.details`)" :key="rt(item)">
                  {{ rt(item) }}
                </li>
              </ul>
              <a
                class="visit text-link"
                :href="project.link"
                target="_blank"
                rel="noopener noreferrer"
                >{{ t('projects.viewSite')
                }}<span class="sr-only"> {{ project.host }} ({{ t('projects.newTab') }})</span></a
              >
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div class="section bg-sand">
      <div class="wrap blocks">
        <section class="block">
          <h2>Questions fréquentes</h2>
          <ul class="points">
            <li v-for="[question, answer] in page.faq" :key="question">
              <h3>{{ fr(question) }}</h3>
              <p class="prose">{{ fr(answer) }}</p>
            </li>
          </ul>
        </section>
        <nav class="block" aria-labelledby="others">
          <h2 id="others">Voir aussi</h2>
          <ul class="others">
            <li v-for="other in others" :key="other.slug">
              <a class="text-link" :href="landingPath(other)">{{ other.nav }}</a>
            </li>
            <li><a class="text-link" href="/">Hudayfa Koujdal, le portfolio</a></li>
          </ul>
        </nav>
      </div>
    </div>
  </main>

  <SiteFooter :home="false" />
</template>

<style scoped>
.header {
  padding: 12px var(--gutter);
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}

.logo-image {
  height: 30px;
}

.start {
  min-height: 44px;
  padding-inline: 18px;
  font-size: 14px;
}

.top {
  padding-top: 28px;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--color-ink-soft);
  font-size: 14px;
}

.crumbs a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}

h1 {
  max-width: 18ch;
  margin: 8px 0 20px;
  color: var(--color-green);
  font-size: clamp(36px, 6vw, 60px);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.03em;
}

.prose {
  max-width: 65ch;
  color: var(--color-ink-soft);
  font-size: 16px;
  line-height: 1.65;
}

.prose + .prose,
.prose + .points {
  margin-top: 16px;
}

.lead {
  color: var(--color-ink);
  font-size: 18px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.blocks {
  display: grid;
  gap: 52px;
}

.block {
  display: grid;
  gap: 18px;
}

.block h2 {
  color: var(--color-green);
  font-size: 26px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.points {
  display: grid;
  gap: 22px;
}

h3 {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
}

.points .prose {
  margin-top: 4px;
}

.projects {
  display: grid;
  gap: 20px;
  margin-top: 24px;
}

.project {
  position: relative;
  display: grid;
  align-content: start;
  gap: 18px;
  padding: 12px 12px 20px;
}

.project > div:last-child {
  padding-inline: 8px;
}

.meta {
  margin-bottom: 4px;
  color: var(--color-ink-soft);
  font-size: 14px;
}

.details {
  display: grid;
  gap: 6px;
  margin-top: 12px;
  padding-left: 18px;
  color: var(--color-ink-soft);
  font-size: 15px;
  line-height: 1.55;
  list-style: disc;
}

.visit,
.others a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--color-green);
  font-weight: 700;
}

.visit {
  margin-top: 8px;
}

@media (min-width: 768px) {
  .projects {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .project:only-child {
    grid-column: 1 / -1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: center;
    padding: 16px;
  }
}

@media (min-width: 900px) {
  .blocks {
    gap: 72px;
  }

  .block {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr);
    gap: 56px;
  }

  .block h2 {
    font-size: 30px;
  }
}
</style>
