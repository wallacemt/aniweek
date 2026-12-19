<!-- Adaptado de Magic UI (MIT) — scroll-progress -->
<script setup lang="ts">
import { artSize, landingArt } from '../../media'
defineProps<{ progress: number; moving: boolean; reverse: boolean }>()
</script>
<template>
  <div class="reading-progress" aria-hidden="true">
    <span class="reading-fill" :style="{ transform: 'scaleX(' + progress + ')' }"></span>
    <span v-if="progress > 0" class="cat-track" :style="{ transform: 'translateX(' + progress * 100 + '%)' }">
      <img :class="{ walking: moving, reverse }" :src="landingArt('mascot/side')" v-bind="artSize('mascot/side')" alt="" />
    </span>
  </div>
</template>
<style scoped>
.reading-progress { position:fixed; inset:0 0 auto; height:4px; z-index:64; pointer-events:none; background:#fff3; }
.reading-fill { position:absolute; inset:0; background:var(--landing-accent); transform-origin:left; }
.cat-track { position:absolute; inset:0 30px auto 0; }
img { position:absolute; display:block; left:0; top:2px; width:28px; height:auto; --facing:1; scale:var(--facing) 1; }
img.reverse { --facing:-1; }
img.walking { animation:step .32s ease-in-out infinite alternate; }
@keyframes step { to { transform:translateY(3px) rotate(-7deg); } }
@media (prefers-reduced-motion:reduce) { .reading-fill { transform:none !important; } .cat-track { display:none; } }
</style>
