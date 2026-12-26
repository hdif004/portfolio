<script setup>
import { useI18n } from 'vue-i18n'
import ProjectVisual from '../ProjectVisual.vue'

/** Section Réalisations quand il n'y a qu'un projet à montrer : sa fiche, directement ouverte. */
defineProps({
  project: { type: Object, required: true },
  text: { type: String, required: true },
})

const { t, tm, rt } = useI18n()
</script>

<template>
  <section id="projects" class="section">
    <div class="wrap">
      <h2 v-reveal class="title heading">{{ t('nav.projects') }}</h2>
      <div v-reveal="{ from: 'rise' }">
        <article v-tilt class="card case">
          <ProjectVisual :project="project" />
          <div class="body">
            <p class="meta">{{ t(`projects.items.${project.id}.meta`) }}</p>
            <h3>{{ t(`projects.items.${project.id}.title`) }}</h3>
            <p class="text">{{ text }}</p>
            <ul class="points">
              <li
                v-for="(point, i) in tm(`projects.items.${project.id}.details`)"
                :key="i"
                v-reveal="{ from: 'left', delay: i * 90 }"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                {{ rt(point) }}
              </li>
            </ul>
            <a
              class="btn btn-secondary"
              :href="project.link"
              target="_blank"
              rel="noopener noreferrer"
              >{{ t('projects.viewSite')
              }}<span class="sr-only"> {{ project.host }} ({{ t('projects.newTab') }})</span></a
            >
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.case {
  position: relative;
  display: grid;
  gap: 18px;
  padding: 12px;
  border-radius: var(--radius-panel);
  box-shadow: var(--shadow-soft);
}

.body {
  padding: 4px 8px 12px;
}

.heading {
  margin-bottom: 28px;
}

.meta {
  color: var(--color-ink-soft);
  font-size: 14px;
}

h3 {
  margin-top: 4px;
  color: var(--color-green);
  font-size: 25px;
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.02em;
}

.text {
  margin-top: 12px;
  color: var(--color-ink-soft);
  line-height: 1.6;
}

.points {
  display: grid;
  gap: 12px;
  margin: 20px 0 24px;
}

.points li {
  display: flex;
  gap: 12px;
  color: #2b3a2f;
  line-height: 1.5;
}

.points svg {
  flex: none;
  width: 24px;
  height: 24px;
  padding: 5px;
  border-radius: 50%;
  background: var(--color-green-pale);
  fill: none;
  stroke: var(--color-green);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (hover: hover) {
  .case:hover {
    --lift: 1;
  }
}

@media (min-width: 900px) {
  .case {
    grid-template-columns: 1.08fr 1fr;
    padding: 16px;
  }

  .case :deep(.visual) {
    height: 100%;
    aspect-ratio: auto;
  }

  /* La capture sort du cadre : plus grande, donc plus lisible. */
  .case :deep(.browser-mock) {
    position: absolute;
    top: 14%;
    left: 8%;
    width: 112%;
  }

  .case :deep(.phone-in) {
    right: 9%;
    bottom: -7%;
    width: 31%;
  }

  .body {
    padding: 28px 24px 24px 20px;
  }

  .heading {
    font-size: 36px;
  }

  h3 {
    font-size: 29px;
  }
}
</style>
