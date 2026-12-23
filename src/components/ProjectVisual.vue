<script setup>
import { useI18n } from 'vue-i18n'
import BrowserMock from './BrowserMock.vue'

/** Aperçu d'un projet : le site dans un navigateur, et sa version mobile dans un téléphone. */
defineProps({
  project: { type: Object, required: true },
})

const { t } = useI18n()

const previewSrc = (project, format) =>
  `${import.meta.env.BASE_URL}previews/${project.preview}-${format}.webp`
</script>

<template>
  <div class="visual">
    <BrowserMock
      class="browser-mock"
      :src="previewSrc(project, 'desktop')"
      :alt="t('projects.previewDesktop', { site: project.host })"
      :host="project.host"
    />
    <span v-reveal="{ from: 'rise', delay: 380 }" class="phone-in">
      <span class="phone">
        <img
          :src="previewSrc(project, 'mobile')"
          :alt="t('projects.previewMobile', { site: project.host })"
          width="390"
          height="844"
          loading="lazy"
          decoding="async"
        />
      </span>
    </span>
  </div>
</template>

<style scoped>
.visual {
  position: relative;
  padding: 5.5% 5.5% 0;
  overflow: hidden;
  border-radius: 12px;
  background: #dde6d8;
  aspect-ratio: 16 / 10.6;
}

/* Le navigateur et le téléphone suivent la souris, à deux profondeurs (`--tx`, `--ty` : v-tilt). */
.browser-mock {
  transform: translate(
    calc(var(--tx, 0) * -5px),
    calc(var(--ty, 0) * -4px + var(--lift, 0) * -4px)
  );
  transition: transform 0.35s var(--ease-out);
}

.phone-in {
  position: absolute;
  right: 5%;
  bottom: -9%;
  width: 21%;
}

.phone {
  display: block;
  padding: 5%;
  border-radius: 14px;
  background: linear-gradient(120deg, #efece4, #bdbaae);
  box-shadow: 0 14px 24px -8px rgb(30 43 33 / 0.45);
  transform: translate(calc(var(--tx, 0) * 9px), calc(var(--ty, 0) * 7px + var(--lift, 0) * -18px))
    rotate(calc(var(--lift, 0) * -3deg));
  transition: transform 0.4s var(--ease-spring);
}

.phone img {
  display: block;
  width: 100%;
  border: 2px solid #0f1210;
  border-radius: 12px;
}
</style>
