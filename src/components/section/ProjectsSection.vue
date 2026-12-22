<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ProjectDetail from '../ProjectDetail.vue'
import ProjectVisual from '../ProjectVisual.vue'

const { t, tm, rt } = useI18n()

/**
 * Uniquement des missions livrées pour des clients. `id` : textes dans les fichiers de langue.
 * `preview` : captures `public/previews/<preview>-desktop.webp` et `-mobile.webp`, générées par
 * `npm run screenshots` (les boutiques Shopify refusent d'être affichées dans une iframe).
 */
const projects = [
  { id: 'isaac', host: 'isaac-alpine.com', preview: 'isaac-alpine' },
  { id: 'amadal', host: 'amadal.ma', preview: 'amadal' },
  { id: 'santibe', host: 'santibe.fr', preview: 'santibe' },
  { id: 'soliferme', host: 'soliferme.fr', preview: 'soliferme' },
  { id: 'soraali', host: 'soraali.com', preview: 'soraali' },
  { id: 'mudaparis', host: 'mudaparis.com', preview: 'mudaparis' },
].map((project) => ({ ...project, link: `https://${project.host}` }))

const detail = ref(null)
const openDetail = (project, event) =>
  detail.value.open(project, event.currentTarget.closest('.project'))
</script>

<template>
  <section id="projects" class="section">
    <div class="wrap">
      <h2 v-reveal class="title">{{ t('projects.title') }}</h2>
      <p v-reveal="{ delay: 80 }" class="subtitle">{{ t('projects.subtitle') }}</p>

      <!-- Mobile : carrousel au doigt. À partir de la tablette : grille de deux colonnes. -->
      <ul class="list">
        <li
          v-for="(project, i) in projects"
          :key="project.id"
          v-reveal="{ from: i % 2 ? 'riseAlt' : 'rise', delay: (i % 2) * 130 }"
        >
          <article v-tilt class="card project">
            <ProjectVisual :project="project" />
            <div class="body">
              <p class="meta">{{ t(`projects.items.${project.id}.meta`) }}</p>
              <h3>{{ t(`projects.items.${project.id}.title`) }}</h3>
              <ul class="tags">
                <li
                  v-for="tag in tm(`projects.items.${project.id}.tags`)"
                  :key="rt(tag)"
                  class="tag"
                >
                  {{ rt(tag) }}
                </li>
              </ul>
              <div class="links">
                <!-- Le bouton couvre toute la carte ; le lien vers le site passe au-dessus. -->
                <button type="button" class="more" @click="openDetail(project, $event)">
                  {{ t('projects.seeDetail')
                  }}<span class="sr-only"> : {{ t(`projects.items.${project.id}.title`) }}</span>
                  <span class="arrow" aria-hidden="true">→</span>
                </button>
                <a
                  class="visit text-link"
                  :href="project.link"
                  target="_blank"
                  rel="noopener noreferrer"
                  >{{ t('projects.viewSite')
                  }}<span class="sr-only"> {{ project.host }} ({{ t('projects.newTab') }})</span></a
                >
              </div>
            </div>
          </article>
        </li>
      </ul>

      <p v-pause-offscreen class="swipe">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        {{ t('projects.swipe') }}
      </p>
    </div>

    <ProjectDetail ref="detail" />
  </section>
</template>

<style scoped>
.subtitle {
  margin: 8px 0 24px;
  color: var(--color-ink-soft);
  font-size: 15px;
}

.list {
  display: flex;
  gap: 14px;
  margin-inline: calc(var(--gutter) * -1);
  padding: 4px var(--gutter) 14px;
  overflow-x: auto;
  scroll-padding-inline: var(--gutter);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.list::-webkit-scrollbar {
  display: none;
}

.list > li {
  flex: 0 0 84%;
  scroll-snap-align: start;
}

.project {
  position: relative; /* contient aussi le texte masqué, sinon il élargit la page */
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  padding: 12px;
  transform: perspective(1100px) rotateX(calc(var(--ty, 0) * -3deg))
    rotateY(calc(var(--tx, 0) * 4deg));
  transition:
    transform 0.4s var(--ease-out),
    border-color 0.2s,
    box-shadow 0.3s;
}

@media (hover: hover) {
  .project:hover {
    --lift: 1;
    border-color: var(--color-green);
    box-shadow: 0 34px 50px -34px rgb(30 43 33 / 0.5);
  }

  .project:hover .arrow {
    transform: translateX(5px);
  }
}

.body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  padding: 0 6px 6px;
}

.meta {
  color: var(--color-ink-soft);
  font-size: 13px;
}

h3 {
  margin: 4px 0 12px;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.25;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.links {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-top: auto;
}

.more,
.visit {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}

.more {
  gap: 6px;
  color: var(--color-green);
  font-weight: 700;
}

.more::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--radius-card);
}

.more:focus-visible {
  outline: 0;
}

.more:focus-visible::after {
  outline: 2px solid var(--color-green);
  outline-offset: 3px;
}

.arrow {
  transition: transform 0.35s var(--ease-spring);
}

.visit {
  position: relative;
  z-index: 1;
  color: var(--color-ink-soft);
  font-size: 14px;
  font-weight: 600;
}

.visit:hover {
  color: var(--color-green);
}

.swipe svg {
  animation: nudge 1.6s ease-in-out infinite;
}

@keyframes nudge {
  50% {
    transform: translateX(6px);
  }
}

.swipe {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 6px;
  color: var(--color-ink-soft);
  font-size: 13px;
  font-weight: 600;
}

.swipe svg {
  width: 16px;
  fill: none;
  stroke: var(--color-green-soft);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (min-width: 640px) {
  .list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    margin: 0;
    padding: 0;
    overflow: visible;
  }

  .swipe {
    display: none;
  }
}

@media (min-width: 900px) {
  .title {
    font-size: 36px;
  }

  .subtitle {
    margin-bottom: 32px;
    font-size: 16px;
  }

  .project {
    gap: 16px;
    padding: 16px;
  }

  .body {
    padding: 0 8px 8px;
  }

  .meta {
    font-size: 14px;
  }

  h3 {
    font-size: 20px;
  }
}
</style>
