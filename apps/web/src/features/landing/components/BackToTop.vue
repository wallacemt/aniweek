<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUp } from 'lucide-vue-next'
import { landingCopy } from '../copy'
defineProps<{ progress: number; visible: boolean }>()
const focused = ref(false)
</script>
<template>
  <button class="back-top" type="button" :class="{ visible: visible || focused }" :tabindex="visible ? 0 : -1"
    :aria-hidden="!visible && !focused" @focus="focused = true" @blur="focused = false" :aria-label="landingCopy.top">
    <!-- Adaptado de Magic UI (MIT) — animated-circular-progress-bar -->
    <svg viewBox="0 0 48 48" class="ring" aria-hidden="true">
      <circle cx="24" cy="24" r="21" />
      <circle class="ring-progress" cx="24" cy="24" r="21" pathLength="100"
        stroke-dasharray="100" :stroke-dashoffset="100 - progress * 100" />
    </svg>
    <ArrowUp :size="21" aria-hidden="true" />
  </button>
</template>
<style scoped>
.back-top { position:fixed; z-index:45; right:max(1rem,env(safe-area-inset-right)); bottom:max(1rem,env(safe-area-inset-bottom)); width:3.15rem; aspect-ratio:1; display:grid; place-items:center; color:white; background:#1e1434; box-shadow:0 4px 18px #080311a8; border:0; border-radius:9999px; overflow:hidden; opacity:0; pointer-events:none; transition:background-color 150ms ease-out,box-shadow 150ms ease-out,opacity 150ms ease-out; cursor:pointer; }
.back-top.visible { opacity:1; pointer-events:auto; }
.back-top:is(:hover,:focus-visible) { background:#2a1e43; box-shadow:0 5px 18px #080311c4; }
.landing .back-top:focus:not(:focus-visible) { outline:none; }
.landing .back-top:focus-visible { outline:2px solid var(--landing-accent); outline-offset:4px; }
.ring { overflow:hidden; border-radius:inherit; position:absolute; inset:.1rem; width:calc(100% - .2rem); transform:rotate(-90deg); fill:none; stroke:#5b496e; stroke-width:2; }
.ring-progress { stroke:var(--landing-accent); stroke-linecap:round; }
@media (max-width:47.99rem) {
  .back-top { right:max(.4rem,env(safe-area-inset-right)); bottom:max(.55rem,env(safe-area-inset-bottom)); width:2.75rem; }
  .back-top.in-finale { bottom:auto; top:max(5.65rem,calc(env(safe-area-inset-top) + 5rem)); }
}
</style>
