<!-- Adaptado de Magic UI (MIT) — interactive-grid-pattern -->
<script setup lang="ts">
import { onMounted, onScopeDispose, ref } from 'vue'

const layer = ref<HTMLElement>()
let board: HTMLElement | null = null
const square = 26

function move(event: PointerEvent) {
  if (!layer.value || event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
  const rect = layer.value.getBoundingClientRect()
  const x = Math.floor((event.clientX - rect.left) / square) * square
  const y = Math.floor((event.clientY - rect.top) / square) * square
  layer.value.style.setProperty('--square-position', `translate(${x}px,${y}px)`)
  layer.value.classList.add('active')
}
function leave() {
  layer.value?.classList.remove('active')
}
onMounted(() => {
  board = layer.value?.parentElement ?? null
  board?.addEventListener('pointermove', move, { passive: true })
  board?.addEventListener('pointerleave', leave)
})
onScopeDispose(() => {
  board?.removeEventListener('pointermove', move)
  board?.removeEventListener('pointerleave', leave)
})
</script>
<template><span ref="layer" class="grid-squares" aria-hidden="true"></span></template>
<style scoped>
.grid-squares { position:absolute; z-index:-1; inset:0; overflow:hidden; border-radius:inherit; pointer-events:none; }
.grid-squares::after { content:''; display:block; width:26px; height:26px; background:#49237325; opacity:0; transform:var(--square-position); transition:opacity .18s; }
.grid-squares.active::after { opacity:1; }
@media (prefers-reduced-motion:reduce) { .grid-squares { display:none; } }
</style>
