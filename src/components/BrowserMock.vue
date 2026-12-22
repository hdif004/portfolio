<script setup>
/** `src` : capture de 1200 px. Sa version de 720 px (`-720.webp`) sert aux petits écrans. */
defineProps({
  src: { type: String, required: true },
  alt: { type: String, required: true },
  host: { type: String, required: true },
})
</script>

<template>
  <!-- Faux navigateur : barre avec les trois pastilles et l'adresse, capture bureau en dessous. -->
  <span class="browser">
    <span class="bar">
      <span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="host">{{ host }}</span>
    </span>
    <img
      :src="src"
      :srcset="`${src.replace('.webp', '-720.webp')} 720w, ${src} 1200w`"
      sizes="(min-width: 1180px) 470px, (min-width: 640px) 42vw, 70vw"
      :alt="alt"
      width="1200"
      height="750"
      loading="lazy"
      decoding="async"
    />
  </span>
</template>

<style scoped>
.browser {
  display: block;
  overflow: hidden;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 18px 30px -16px rgb(30 43 33 / 0.4);
}

.bar {
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-bottom: 1px solid var(--color-line);
  background: #f7f5ef;
}

.dots {
  display: flex;
  gap: 5px;
}

.dots span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #cfcbbe;
}

.host {
  flex: 1;
  padding-right: 31px;
  color: var(--color-ink-soft);
  font-size: 11px;
  font-weight: 600;
  text-align: center;
}

img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 8 / 5;
  object-fit: cover;
  object-position: top;
}
</style>
