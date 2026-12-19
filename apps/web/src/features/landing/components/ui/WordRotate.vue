<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/word-rotate
import { ref, watchEffect } from 'vue'
import { motionQuery, useLandingMedia } from '../../composables/useLandingMedia'

const props = defineProps<{ words: string[]; paused?: boolean }>()
const index = ref(0)
const animate = useLandingMedia(motionQuery)
watchEffect((cleanup) => {
  if (!animate.value || props.paused || props.words.length < 2) return
  const interval = window.setInterval(() => {
    index.value = (index.value + 1) % props.words.length
  }, 3200)
  cleanup(() => clearInterval(interval))
})
</script>

<template>
  <span class="words">
    <span v-for="word in words" :key="word" class="word-measure" aria-hidden="true">{{ word }}</span>
    <Transition name="word">
      <span :key="animate ? index : 0" class="word-active" aria-hidden="true">{{ words[animate ? index : 0] }}</span>
    </Transition>
    <span class="sr-only">{{ words[0] }}</span>
  </span>
</template>

<style scoped>
.words { display:inline-grid; vertical-align:baseline; }
.word-measure,.word-active { grid-area:1/1; }
.word-measure { visibility:hidden; }
@media (prefers-reduced-motion:no-preference) {
  .word-enter-active,.word-leave-active { transition:transform .24s ease,opacity .24s ease; }
  .word-enter-from { transform:translateY(-.35em); opacity:0; }
  .word-leave-to { transform:translateY(.35em); opacity:0; }
}
</style>
