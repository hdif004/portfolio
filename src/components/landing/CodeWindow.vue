<script setup>
import { ref } from 'vue'
import { usePlayOnView } from '../../composables/usePlayOnView.js'

/** Fenêtre de code, comme sur l'accueil : les lignes s'allument une à une, puis elle se redresse. */
const props = defineProps({
  title: { type: String, required: true },
  /** Lignes : morceaux `[texte, mis en avant]`. */
  lines: { type: Array, required: true },
})

const root = ref(null)
const lit = ref(0)

usePlayOnView(
  root,
  (after) => props.lines.forEach((_, i) => after(500 + i * 170, () => (lit.value = i + 1))),
  () => (lit.value = props.lines.length),
)
</script>

<template>
  <div ref="root" v-pause-offscreen class="window" :class="{ 'is-done': lit === lines.length }">
    <div class="bar">
      <span class="dots" aria-hidden="true"><span></span><span></span><span></span></span>
      <span>{{ title }}</span>
    </div>
    <div class="code">
      <div v-for="(line, i) in lines" :key="i" class="line" :class="{ 'is-lit': i < lit }">
        <template v-for="([text, strong], j) in line" :key="j"
          ><b v-if="strong">{{ text }}</b
          ><template v-else>{{ text }}</template></template
        >
      </div>
      <span class="caret" aria-hidden="true"></span>
    </div>
  </div>
</template>

<style scoped>
.window {
  overflow: hidden;
  border: 1px solid #dedacd;
  border-radius: 20px;
  background: var(--color-code);
  box-shadow: var(--shadow-deep);
  transform: rotate(-1.4deg);
  transition: transform 0.8s var(--ease-spring);
}

.is-done {
  transform: none;
}

.bar {
  position: relative;
  display: grid;
  place-items: center;
  height: 42px;
  background: #f7f5ef;
  color: var(--color-ink-soft);
  font-size: 13px;
  font-weight: 600;
}

.dots {
  position: absolute;
  left: 16px;
  display: flex;
  gap: 7px;
}

.dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #cfcbbe;
}

.code {
  padding: 22px 18px 26px;
  color: var(--color-code-text);
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 2;
}

.line {
  min-height: 2em;
  opacity: 0.14;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  transition: opacity 0.25s;
}

.line.is-lit {
  opacity: 1;
}

.line b {
  color: var(--color-code-value);
  font-weight: 400;
}

.caret {
  display: block;
  width: 9px;
  height: 18px;
  margin-top: 6px;
  background: #9db59a;
  animation: blink 1.1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

@media (min-width: 640px) {
  .code {
    padding: 28px 32px 32px;
    font-size: 15px;
  }
}
</style>
