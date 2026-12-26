<script setup>
/** Carte posée un peu de travers (`--r`, fixé par le parent) : elle se redresse au survol. */
defineProps({
  icon: { type: String, required: true },
  title: { type: String, required: true },
  text: { type: String, required: true },
})
</script>

<template>
  <div v-tilt class="card promise">
    <span class="icon" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path :d="icon" /></svg>
    </span>
    <div>
      <h3>{{ title }}</h3>
      <p>{{ text }}</p>
    </div>
  </div>
</template>

<style scoped>
.promise {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 20px;
  box-shadow: var(--shadow-soft);
  transform: perspective(800px) rotate(calc(var(--r) * (1 - var(--on, 0))))
    rotateX(calc(var(--ty, 0) * -5deg)) rotateY(calc(var(--tx, 0) * 6deg));
  transition:
    transform 0.4s var(--ease-out),
    border-color 0.2s;
}

/* Au survol, la carte se redresse, suit la souris et son icône s'anime. */
@media (hover: hover) {
  .promise:hover {
    --on: 1;
    border-color: var(--color-green);
  }

  .promise:hover .icon {
    background: var(--color-green);
    transform: rotate(-8deg) scale(1.1);
  }

  .promise:hover .icon svg {
    stroke: #fff;
  }
}

.icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--color-green-pale);
  transition:
    background-color 0.25s,
    transform 0.35s var(--ease-spring);
}

.icon svg {
  width: 22px;
  fill: none;
  stroke: var(--color-green);
  transition: stroke 0.25s;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

h3 {
  font-size: 17px;
  font-weight: 700;
}

.promise p {
  margin-top: 4px;
  color: var(--color-ink-soft);
  font-size: 15px;
  line-height: 1.55;
}

@media (min-width: 900px) {
  .promise {
    padding: 24px 26px;
  }

  h3 {
    font-size: 18px;
  }
}
</style>
