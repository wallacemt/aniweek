<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/magic-card
function spotlight(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || !(event.currentTarget instanceof HTMLElement)) return
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--spot', `translate3d(${event.clientX - rect.left}px,${event.clientY - rect.top}px,0) translate(-50%,-50%)`)
}
</script>

<template>
  <article class="magic-card" @pointermove="spotlight">
    <div class="spot-mask" aria-hidden="true"><div /></div>
    <slot />
  </article>
</template>

<style scoped>
.magic-card { position:relative; isolation:isolate; }
.spot-mask { position:absolute; inset:0; z-index:-1; overflow:hidden; border-radius:inherit; pointer-events:none; }
.spot-mask div { width:24rem; aspect-ratio:1; background:radial-gradient(closest-side,var(--tile-accent,#a88aff),transparent); transform:var(--spot, translate(-50%,-50%)); opacity:0; }
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
  .spot-mask div { transition:opacity .28s; }
  .magic-card:hover .spot-mask div { opacity:.27; }
}
</style>
