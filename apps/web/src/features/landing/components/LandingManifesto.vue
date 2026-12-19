<script setup lang="ts">
import { landingCopy } from '../copy'
import { artSize, landingArt } from '../media'
import SectionDivider from './SectionDivider.vue'
import TextReveal from './ui/TextReveal.vue'
</script>

<template>
  <section class="manifesto" :aria-label="landingCopy.manifesto.label">
    <div class="landing-shell landing-section manifesto-layout">
      <img class="manifesto-cat" :src="landingArt('mascot/watch')" v-bind="artSize('mascot/watch')" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <div>
        <TextReveal class="lp-display" :text="landingCopy.manifesto.title" />
      </div>
    </div>
    <SectionDivider :number="1" />
  </section>
</template>

<style scoped>
.manifesto { overflow:clip; background:#e4d7ff; color:#2a1847; }
.manifesto-layout { position:relative; display:grid; grid-template-columns:minmax(0,.72fr) minmax(0,1.6fr); gap:clamp(1rem,4vw,3rem); align-items:center; }
.manifesto-cat { width:min(100%,350px); height:auto; transform:rotate(-7deg); }
.manifesto :deep(.text-reveal) { font-size:clamp(2.35rem,6.1vw,6.1rem); }
@media (max-width:40rem) {
  .manifesto-layout { grid-template-columns:1fr; }
  .manifesto-cat { width:8rem; justify-self:end; grid-row:2; margin:0; }
}
</style>
