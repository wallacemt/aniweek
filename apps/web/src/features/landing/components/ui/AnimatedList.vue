<script setup lang="ts" generic="T">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/animated-list
import { ref, watchEffect } from 'vue'
import { motionQuery, useLandingMedia } from '../../composables/useLandingMedia'
import { useNearViewport } from '../../composables/useNearViewport'

const props = defineProps<{ items: T[] }>()
const list = ref<HTMLElement>()
const seen = useNearViewport(list, '0px', true)
const animate = useLandingMedia(motionQuery)
const visibleCount = ref(1)
watchEffect((cleanup) => {
  if (!animate.value || !seen.value) return
  const timer = window.setInterval(() => {
    visibleCount.value++
    if (visibleCount.value >= props.items.length) clearInterval(timer)
  }, 580)
  cleanup(() => clearInterval(timer))
})
</script>

<template>
  <ul ref="list" class="animated-list">
    <li v-for="(item,index) in items" :key="index" :class="{ pending: animate && index >= visibleCount }">
      <slot :item="item" />
    </li>
  </ul>
</template>

<style scoped>
.animated-list { display:grid; gap:.38rem; }
li { display:flex; align-items:center; gap:.5rem; }
@media (prefers-reduced-motion:no-preference) {
  li { transition:transform .31s ease-out,opacity .31s ease-out; }
  li.pending { opacity:0; transform:translateY(.6rem) scale(.96); }
}
</style>
