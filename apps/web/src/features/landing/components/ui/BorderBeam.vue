<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/border-beam
import { ref } from 'vue'
import { useNearViewport } from '../../composables/useNearViewport'

const beam = ref<HTMLElement>()
const visible = useNearViewport(beam)
</script>

<template><span ref="beam" class="border-beam" :class="{ visible }" aria-hidden="true"><span /></span></template>

<style scoped>
.border-beam { position:absolute; inset:0; border-radius:inherit; pointer-events:none; border:1px solid #b19cd99c; }
.border-beam span { position:absolute; inset:0; border-radius:inherit; padding:2px; overflow:hidden; mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); mask-composite:exclude; }
.border-beam span::after { content:''; position:absolute; inset:-130%; background:conic-gradient(transparent 44%,#b07bff 49%,#fff 50%,#40d9ff 51%,transparent 54%); }
@media (prefers-reduced-motion:no-preference) { .border-beam span::after { animation:beam 8s linear 2 paused; } .border-beam.visible span::after { animation-play-state:running; } }
@keyframes beam { to { transform:rotate(1turn); } }
</style>
