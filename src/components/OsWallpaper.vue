<script setup>
import { useId } from 'vue'

/** Fond d'écran commun à l'ordinateur et au téléphone : des dunes au crépuscule. */
const id = useId()
</script>

<template>
  <svg
    class="wallpaper"
    viewBox="0 0 160 100"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`${id}-sky`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#26345c" />
        <stop offset=".34" stop-color="#535c91" />
        <stop offset=".56" stop-color="#a27fa6" />
        <stop offset=".74" stop-color="#efb09a" />
        <stop offset="1" stop-color="#f8d5b0" />
      </linearGradient>
      <radialGradient :id="`${id}-sun`" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff1d8" stop-opacity=".9" />
        <stop offset=".25" stop-color="#ffdcb8" stop-opacity=".5" />
        <stop offset="1" stop-color="#ffd0ae" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="`${id}-back`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#c98f9d" />
        <stop offset="1" stop-color="#7c6496" />
      </linearGradient>
      <linearGradient :id="`${id}-mid`" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8f6d9b" />
        <stop offset="1" stop-color="#41447a" />
      </linearGradient>
      <linearGradient :id="`${id}-front`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#46497f" />
        <stop offset="1" stop-color="#1c2547" />
      </linearGradient>
    </defs>
    <rect width="160" height="100" :fill="`url(#${id}-sky)`" />
    <circle cx="92" cy="62" r="42" :fill="`url(#${id}-sun)`" />
    <path d="M0 70C22 60 40 58 62 65s44 8 62-1 28-9 36-7v43H0z" :fill="`url(#${id}-back)`" />
    <path d="M0 80c20-2 38-10 60-7s36 14 58 10 30-13 42-14v31H0z" :fill="`url(#${id}-mid)`" />
    <path d="M0 84c26-3 44 6 70 9s60-1 90-9v16H0z" :fill="`url(#${id}-front)`" />
  </svg>
</template>

<style scoped>
.wallpaper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
