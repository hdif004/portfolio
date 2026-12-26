<script setup>
import { useI18n } from 'vue-i18n'
import { LANDINGS, landingPath } from '../../landing.js'
import { navigateTo, sectionHref, SECTIONS } from '../../navigation.js'

const props = defineProps({
  /** Hors de l'accueil, les liens de section ramènent à la page d'accueil. */
  home: { type: Boolean, default: true },
})

const { t, locale } = useI18n()
const year = new Date().getFullYear()

const go = (event, id) => {
  if (!sectionHref(id, props.home).startsWith('#')) return
  event.preventDefault()
  navigateTo(id)
}
</script>

<template>
  <footer id="footer" class="footer">
    <div class="wrap content">
      <p class="role">{{ t('footer.role') }}</p>
      <nav :aria-label="t('a11y.footerNav')" class="links">
        <a
          v-for="id in SECTIONS.slice(1)"
          :key="id"
          :href="sectionHref(id, home)"
          @click="go($event, id)"
          >{{ t(`nav.${id}`) }}</a
        >
        <span class="break"></span>
        <!-- Les pages de service n'existent qu'en français. -->
        <template v-if="locale === 'fr'">
          <a v-for="page in LANDINGS" :key="page.slug" :href="landingPath(page)">{{ page.nav }}</a>
          <span class="break"></span>
        </template>
        <a
          href="https://www.linkedin.com/in/hudayfa-koujdal-930068258/"
          target="_blank"
          rel="noopener noreferrer"
          >LinkedIn</a
        >
        <a href="https://github.com/hdif004" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="#top" @click.prevent="navigateTo('hero')">{{ t('footer.top') }}</a>
      </nav>
      <p class="rights">© {{ year }} Hudayfa Koujdal. {{ t('footer.rights') }}</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 40px var(--gutter) 32px;
  background: var(--color-green);
  color: #fff;
}

.content {
  display: grid;
  gap: 24px;
}

.role {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.5;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;
}

.links a {
  display: inline-flex;
  align-items: center;
  min-width: 44px;
  min-height: 44px;
  font-weight: 600;
  text-decoration: underline transparent;
  text-underline-offset: 5px;
  transition: text-decoration-color 0.2s;
}

.links a:hover {
  text-decoration-color: #fff;
}

.links a:focus-visible {
  outline-color: #fff;
}

.break {
  flex-basis: 100%;
}

.rights {
  color: var(--color-green-pale);
  font-size: 13px;
}

@media (min-width: 900px) {
  .footer {
    padding-block: 56px 36px;
  }

  .content {
    grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
    align-items: center;
    gap: 28px;
  }

  .links {
    justify-content: flex-end;
  }

  .rights {
    grid-column: 1 / -1;
  }
}
</style>
