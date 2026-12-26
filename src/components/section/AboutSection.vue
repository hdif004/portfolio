<script setup>
import { useI18n } from 'vue-i18n'
import IconCard from '../IconCard.vue'
import { navigateTo } from '../../navigation.js'

const { t } = useI18n()
const cvUrl = `${import.meta.env.BASE_URL}CV.pdf`

const promises = [
  { id: 'clear', icon: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z' },
  {
    id: 'flexible',
    icon: 'M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5',
  },
  {
    id: 'after',
    icon: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  },
]
</script>

<template>
  <section id="about" class="section bg-sand">
    <div class="wrap about">
      <div v-reveal class="intro">
        <p class="eyebrow">{{ t('about.eyebrow') }}</p>
        <h2 class="title">{{ t('about.title') }}</h2>
        <p class="lead">{{ t('about.intro') }}</p>
        <p class="background">{{ t('about.background') }}</p>
      </div>

      <ul class="promises">
        <li v-for="(promise, i) in promises" :key="promise.id" class="promise-item">
          <div v-reveal="{ from: 'deal', delay: i * 140 }">
            <IconCard
              :icon="promise.icon"
              :title="t(`about.promises.${promise.id}.title`)"
              :text="t(`about.promises.${promise.id}.text`)"
            />
          </div>
        </li>
      </ul>

      <div v-reveal class="actions">
        <a class="btn btn-primary" href="#contact" @click.prevent="navigateTo('contact')">{{
          t('nav.start')
        }}</a>
        <a class="cv text-link" :href="cvUrl" download>{{ t('about.cv') }}</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  display: grid;
  gap: 26px;
}

.lead {
  margin-top: 14px;
  color: #2b3a2f;
  font-size: 17px;
  line-height: 1.65;
}

.background {
  margin-top: 14px;
  color: var(--color-ink-soft);
  font-size: 15px;
  line-height: 1.6;
}

.promises {
  display: grid;
  gap: 14px;
}

.promise-item {
  --r: -1.5deg;
}

.promise-item:nth-child(2) {
  --r: 1.2deg;
}

.promise-item:nth-child(3) {
  --r: -1deg;
}

.actions {
  display: grid;
  gap: 6px;
  justify-items: center;
}

.actions .btn {
  width: 100%;
}

.cv {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--color-ink-soft);
  font-size: 14px;
  font-weight: 600;
}

@media (min-width: 640px) {
  .actions {
    display: flex;
    gap: 24px;
  }

  .actions .btn {
    width: auto;
  }
}

@media (min-width: 900px) {
  .about {
    grid-template: 'intro promises' auto 'actions promises' auto / minmax(0, 1fr) minmax(0, 500px);
    align-content: center;
    gap: 28px 64px;
  }

  .intro {
    grid-area: intro;
    align-self: end;
  }

  .promises {
    grid-area: promises;
    align-self: center;
    gap: 16px;
  }

  .actions {
    grid-area: actions;
    align-self: start;
  }

  .lead {
    margin-top: 18px;
    font-size: 18px;
  }

  .promise-item:nth-child(2) {
    margin-left: 48px;
  }

  .promise-item:nth-child(3) {
    margin-left: 16px;
  }
}
</style>
