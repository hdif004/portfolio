<script setup>
import { D_BOTTOM, D_TOP } from '../logo.js'
</script>

<template>
  <!-- Le D coupé, seul, dans la couleur du texte. -->
  <svg viewBox="8 8 89 84" aria-hidden="true" fill="currentColor">
    <path :d="D_TOP" />
    <path :d="D_BOTTOM" />
  </svg>
</template>
