<script setup lang="ts">
import { artSize, landingArt } from '../media'
defineProps<{ number: 1 | 2 }>()
</script>
<template>
  <div class="landing-divider" :class="'divider-' + number" aria-hidden="true">
    <img :src="landingArt('divider-' + number)" v-bind="artSize('divider-' + number)" alt="" loading="lazy" decoding="async" />
  </div>
</template>
<style scoped>
.landing-divider { position:relative; width:100%; pointer-events:none; }
.divider-1 { background:linear-gradient(#e4d7ff, #130e22); }
.divider-2 { background:linear-gradient(#100c17, var(--landing-bg)); }
img { display:block; width:100%; height:auto; margin-inline:auto; object-fit:contain; }
.divider-1 img { max-width:1440px; }
.divider-2 img { max-width:1339px; }
</style>
