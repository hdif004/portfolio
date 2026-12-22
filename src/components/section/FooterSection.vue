<script setup>
import { useI18n } from 'vue-i18n'
import BuildScene from '../BuildScene.vue'
import { navigateTo, SECTIONS } from '../../navigation.js'

const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<template>
  <footer id="footer" class="footer">
    <!-- Le bloc vert sert de table. -->
    <BuildScene class="table" />

    <div class="wrap content">
      <p class="role">{{ t('footer.role') }}</p>
      <nav :aria-label="t('a11y.footerNav')" class="links">
        <a
          v-for="id in SECTIONS.slice(1)"
          :key="id"
          :href="`#${id}`"
          @click.prevent="navigateTo(id)"
          >{{ t(`nav.${id}`) }}</a
        >
        <span class="break"></span>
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
  position: relative;
  padding: 40px var(--gutter) 32px;
  background: var(--color-green);
  color: #fff;
}

.table {
  position: absolute;
  bottom: 100%;
  right: var(--gutter);
  left: var(--gutter);
  max-width: 420px;
  margin-inline: auto;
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

  .table {
    right: max(var(--gutter), calc(50% - 550px));
    left: auto;
    width: min(38vw, 430px);
    max-width: none;
  }

  .content {
    grid-template-columns: 1fr auto;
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
