<script setup>
import { siGithub } from 'simple-icons'

/** Icône d'application de l'ordinateur et du téléphone. La taille est fixée par le parent. */
defineProps({
  name: { type: String, required: true }, // json | cv | projects | github | mail | contact | linkedin
})
</script>

<template>
  <span class="os-icon" :class="name" aria-hidden="true">
    <svg viewBox="0 0 48 48">
      <path
        v-if="name === 'json'"
        d="M20 14c-4 0-5 1.6-5 4.6 0 3-1 4.7-3.5 5.4 2.5.7 3.5 2.4 3.5 5.4 0 3 1 4.6 5 4.600M28 14c4 0 5 1.6 5 4.6 0 3 1 4.7 3.5 5.4-2.5.7-3.5 2.4-3.5 5.4 0 3-1 4.6-5 4.6"
        class="stroke"
      />
      <template v-else-if="name === 'cv'">
        <path d="M13 13h14M13 19h22M13 25h22" class="stroke" />
        <rect x="11" y="31" width="19" height="9" rx="2.5" fill="#ff453a" />
        <path d="M15 35.500h11" stroke="#fff" stroke-width="2.2" stroke-linecap="round" />
      </template>
      <template v-else-if="name === 'projects'">
        <path
          d="M9 16.500a3.5 3.5 0 0 1 3.5-3.500h7l3.5 3.500h12.500a3.5 3.5 0 0 1 3.5 3.500V33a3.5 3.5 0 0 1-3.5 3.500h-23A3.5 3.5 0 0 1 9 33z"
          fill="#d5ecff"
        />
        <path d="M9 21.500h30V33a3.5 3.5 0 0 1-3.5 3.500h-23A3.5 3.5 0 0 1 9 33z" fill="#fff" />
      </template>
      <path v-else-if="name === 'github'" :d="siGithub.path" fill="#fff" class="github-mark" />
      <template v-else-if="name === 'mail'">
        <rect x="9" y="14" width="30" height="21" rx="4" fill="#fff" />
        <path d="M11 17l13 10 13-10" fill="none" stroke="#2f7fe6" stroke-width="2.4" />
      </template>
      <template v-else-if="name === 'linkedin'">
        <circle cx="15.5" cy="14.5" r="3" fill="#fff" />
        <path d="M15.5 21.5V34M23 34V21.5M23 28c0-7.500 10-7.500 10 0v6" class="stroke" />
      </template>
      <path
        v-else
        d="M24 11c8.3 0 15 5.4 15 12.200S32.3 35.4 24 35.400c-1.6 0-3.2-.2-4.6-.6L12 38l1.9-5.800C10.9 30 9 26.8 9 23.2 9 16.4 15.7 11 24 11z"
        fill="#fff"
      />
    </svg>
  </span>
</template>

<style scoped>
.os-icon {
  display: block;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 24%;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.3),
    0 2px 6px rgb(10 14 32 / 0.3);
}

.os-icon svg {
  display: block;
  width: 100%;
  height: 100%;
}

.stroke {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.github-mark {
  transform: translate(9.6px, 9.6px) scale(1.2);
}

.json {
  background: linear-gradient(#4a4a50, #1d1d20);
  color: #f2c78a;
}

.cv {
  background: linear-gradient(#fff, #e9e9ee);
  color: #b4b4bd;
}

.cv .stroke {
  stroke-width: 2.4;
}

.projects {
  background: linear-gradient(#62b8ff, #1f7ff0);
}

.github {
  background: linear-gradient(#3a3a40, #0f0f12);
}

.mail {
  background: linear-gradient(#5cb6ff, #1d6fe8);
}

.linkedin {
  background: linear-gradient(#2f86d6, #0a5aa8);
  color: #fff;
}

.linkedin .stroke {
  stroke-width: 4.6;
  stroke-linecap: butt;
}

.contact {
  background: linear-gradient(#6fe07f, #27b34a);
}
</style>
