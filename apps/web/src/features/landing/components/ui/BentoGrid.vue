<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/bento-grid
</script>

<template><div class="bento-grid"><slot /></div></template>

<style scoped>
.bento-grid { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); gap:clamp(1.5rem,3vw,3rem); align-items:start; }
@media (max-width:53rem) { .bento-grid { grid-template-columns:minmax(0,1fr); gap:2.5rem; } }
</style>
