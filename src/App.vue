<script setup>
import { useI18n } from 'vue-i18n'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/section/HeroSection.vue'
import AboutSection from './components/section/AboutSection.vue'
import ProjectsSection from './components/section/ProjectsSection.vue'
import ServicesSection from './components/section/ServicesSection.vue'
import TryItSection from './components/section/TryItSection.vue'
import ContactSection from './components/section/ContactSection.vue'
import SiteFooter from './components/section/FooterSection.vue'

const { t } = useI18n()
</script>

<template>
  <a href="#main" class="skip-link">{{ t('a11y.skipToContent') }}</a>
  <SiteHeader />
  <main id="main" tabindex="-1">
    <HeroSection />
    <AboutSection />
    <ProjectsSection />
    <ServicesSection />
    <TryItSection />
    <ContactSection />
  </main>
  <SiteFooter />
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
</style>
