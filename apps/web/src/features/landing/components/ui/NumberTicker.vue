<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/number-ticker
import { computed, ref, watchEffect } from 'vue'
import { activeLanguage } from '../../../../lib/format'
import { motionQuery, useLandingMedia } from '../../composables/useLandingMedia'
import { useNearViewport } from '../../composables/useNearViewport'

const props = withDefaults(defineProps<{ value: number; decimals?: number }>(), { decimals: 0 })
const el = ref<HTMLElement>()
const seen = useNearViewport(el, '0px', true)
const animate = useLandingMedia(motionQuery)
const display = ref(0)
const format = computed(() => new Intl.NumberFormat(activeLanguage(), {
  minimumFractionDigits: props.decimals,
  maximumFractionDigits: props.decimals,
}))

watchEffect((cleanup) => {
  const target = props.value
  if (!seen.value || !animate.value) return
  let cancelled = false
  let stop: (() => void) | undefined
  void import('motion-v').then(({ animate: play }) => {
    if (cancelled) return
    const animation = play(0, target, {
      duration: .75,
      ease: 'easeOut',
      onUpdate: (value) => { display.value = value },
    })
    stop = () => animation.stop()
  }).catch(() => {
    if (!cancelled) display.value = target
  })
  cleanup(() => {
    cancelled = true
    stop?.()
  })
})
</script>

<template>
  <span ref="el" class="ticker">
    <span class="measure" aria-hidden="true">{{ format.format(value) }}</span>
    <span aria-hidden="true">{{ format.format(animate ? display : value) }}</span>
    <span class="sr-only">{{ format.format(value) }}</span>
  </span>
</template>

<style scoped>
.ticker { display:inline-grid; font-variant-numeric:tabular-nums; }
.ticker > span:not(.sr-only) { grid-area:1/1; }
.measure { visibility:hidden; }
</style>
