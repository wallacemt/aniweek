<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/scroll-based-velocity
import { ref, watchEffect } from 'vue'
import { motionQuery, useLandingMedia } from '../../composables/useLandingMedia'
import { useNearViewport } from '../../composables/useNearViewport'

const props = defineProps<{ text: string; paused?: boolean }>()
const strip = ref<HTMLElement>()
const row = ref<HTMLElement>()
const visible = useNearViewport(strip)
const animate = useLandingMedia(motionQuery)
let offset = 0

watchEffect((cleanup) => {
  const track = row.value
  if (!visible.value || !animate.value || !track || props.paused) {
    if (!animate.value) track?.style.removeProperty('transform')
    return
  }
  let frame: number
  let previous = performance.now()
  let y = window.scrollY
  let boost = 0
  const width = () => (track.firstElementChild?.getBoundingClientRect().width ?? 0) || 1
  let repeat = width()
  const resize = new ResizeObserver(() => { repeat = width() })
  if (track.firstElementChild) resize.observe(track.firstElementChild)
  function run(time: number) {
    const delta = Math.min(36, time - previous)
    const nextY = window.scrollY
    boost = boost * .9 + Math.min(Math.abs(nextY - y), 130) * .095
    offset = (offset + delta * (.025 + boost * .055)) % repeat
    track!.style.transform = `translate3d(${-offset}px,0,0)`
    previous = time
    y = nextY
    frame = requestAnimationFrame(run)
  }
  frame = requestAnimationFrame(run)
  cleanup(() => {
    cancelAnimationFrame(frame)
    resize.disconnect()
  })
})
</script>

<template>
  <div ref="strip" class="velocity" aria-hidden="true">
    <div ref="row" class="velocity-row"><span v-for="copy in 2" :key="copy">{{ text }} &nbsp;✦&nbsp; </span></div>
  </div>
</template>

<style scoped>
.velocity { overflow:hidden; }
.velocity-row { display:flex; width:max-content; white-space:pre; }
@media (prefers-reduced-motion:reduce) {
  .velocity-row { width:100%; white-space:normal; padding-inline:var(--landing-gutter); }
  .velocity-row span:nth-child(2) { display:none; }
}
</style>
