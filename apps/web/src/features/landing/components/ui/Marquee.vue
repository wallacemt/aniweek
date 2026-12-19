<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/marquee
import { ref } from 'vue'
import { landingCopy } from '../../copy'
import { useNearViewport } from '../../composables/useNearViewport'

const track = ref<HTMLElement>()
const visible = useNearViewport(track)
const paused = defineModel<boolean>({ default: false })
</script>

<template>
  <div ref="track" class="marquee" :class="{ running: visible && !paused }">
    <div class="marquee-window" aria-hidden="true">
      <div class="marquee-track">
        <div v-for="copy in 2" :key="copy" class="marquee-copy"><slot /></div>
      </div>
    </div>
    <button type="button" class="marquee-pause" @click="paused = !paused">
      {{ paused ? landingCopy.motion.resume : landingCopy.motion.pause }}
    </button>
  </div>
</template>

<style scoped>
.marquee { display:flex; align-items:center; gap:.5rem; padding-inline-end:var(--landing-gutter); }
.marquee-window { overflow:hidden; flex:1; min-width:0; }
.marquee-track,.marquee-copy { display:flex; width:max-content; align-items:center; }
.marquee-copy { min-width:100vw; justify-content:space-around; gap:clamp(.35rem,2vw,1.4rem); padding-inline:.4rem; }
.marquee-pause { flex:none; padding:.3rem .6rem; background:#171226; border:1px solid #8068a7; border-radius:.3rem; color:#f4e9ff; font:.66rem var(--font-mono); cursor:pointer; --landing-focus:#271a46; }
.marquee-pause:is(:hover,:focus-visible) { background:#2b1d40; box-shadow:0 2px 6px #271a4650; }
@media (prefers-reduced-motion:no-preference) {
  .marquee-track { animation:marquee-run 27s linear infinite paused; }
  .running:not(:hover) .marquee-track { animation-play-state:running; }
}
@media (prefers-reduced-motion:reduce) {
  .marquee { padding-inline-end:0; }
  .marquee-copy { width:100vw; }
  .marquee-pause { display:none; }
}
@keyframes marquee-run { to { transform:translateX(-50%); } }
</style>
