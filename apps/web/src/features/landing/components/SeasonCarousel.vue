<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Hand } from 'lucide-vue-next'
import { useNearViewport } from '../composables/useNearViewport'
import { landingCopy } from '../copy'

const props = defineProps<{ day: number; loading: boolean; label: string }>()
const hint = defineModel<'new' | 'shown' | 'dismissed'>('hint', { required: true })
const copy = landingCopy.week
const viewport = ref<HTMLElement>()
const track = ref<HTMLElement>()
const visible = useNearViewport(viewport)
const position = ref(0)
const extent = ref(0)
const atStart = computed(() => position.value <= 1)
const atEnd = computed(() => extent.value - position.value <= 1)
const progress = computed(() => extent.value > 1 ? Math.min(1, Math.max(0, position.value / extent.value)) : 0)

let resize: ResizeObserver | undefined
let motion: MediaQueryList | undefined
let nudge: Animation | undefined
let suppressClick = false
let drag: {
  id: number
  origin: number
  originY: number
  start: number
  x: number
  time: number
  velocity: number
  active: boolean
} | undefined

function measure() {
  const el = viewport.value
  if (!el) return
  extent.value = el.scrollWidth - el.clientWidth
  position.value = el.scrollLeft
}

function interact() {
  hint.value = 'dismissed'
  nudge?.cancel()
}

function scrollTo(left: number, immediate = false) {
  viewport.value?.scrollTo({ left, behavior: immediate || motion?.matches ? 'instant' : 'smooth' })
}

function stops() {
  const cards = track.value?.querySelectorAll<HTMLElement>('li')
  const first = cards?.[0]
  if (!first || !cards) return [0]
  return Array.from(cards, (card) => Math.min(card.offsetLeft - first.offsetLeft, extent.value))
}

function step(direction: -1 | 1) {
  interact()
  const points = stops()
  const target = direction === 1
    ? points.find((point) => point > position.value + 1)
    : points.reverse().find((point) => point < position.value - 1)
  if (target !== undefined) scrollTo(target)
}

function onKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  step(event.key === 'ArrowLeft' ? -1 : 1)
}

function onWheel(event: WheelEvent) {
  if (event.ctrlKey || extent.value <= 1) return
  if (event.deltaX || event.shiftKey) interact()
  if (!event.shiftKey || event.deltaX || !event.deltaY) return

  // Alguns dispositivos enviam Shift+roda no eixo vertical.
  const el = viewport.value
  if (!el) return
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1
  event.preventDefault()
  el.scrollBy({ left: event.deltaY * unit, behavior: 'smooth' })
}

function onPointerDown(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  suppressClick = false
  if (props.loading || extent.value <= 1) return
  interact()
  // A rolagem nativa de toque preserva inércia e gestos verticais.
  const el = viewport.value
  if (!el) return
  if (event.pointerType !== 'touch') scrollTo(el.scrollLeft, true)
  drag = {
    id: event.pointerId, origin: event.clientX, originY: event.clientY, start: el.scrollLeft,
    x: event.clientX, time: event.timeStamp, velocity: 0, active: false,
  }
}

function onPointerMove(event: PointerEvent) {
  const el = viewport.value
  if (!el || !drag || drag.id !== event.pointerId) return
  const distance = event.clientX - drag.origin
  if (Math.hypot(distance, event.clientY - drag.originY) > 6) suppressClick = true
  if (event.pointerType === 'touch') return
  if (!drag.active) {
    if (Math.abs(distance) <= 6) return
    drag.active = true
    el.dataset.dragging = ''
    el.setPointerCapture(event.pointerId)
  }

  const elapsed = Math.max(1, event.timeStamp - drag.time)
  const velocity = (drag.x - event.clientX) / elapsed
  drag.velocity = elapsed > 70 ? 0 : drag.velocity * .25 + velocity * .75
  drag.x = event.clientX
  drag.time = event.timeStamp
  el.scrollLeft = drag.start - distance
}

function finishDrag(event: PointerEvent) {
  const el = viewport.value
  if (!el || !drag || drag.id !== event.pointerId) return
  const { active, id, velocity, time } = drag
  drag = undefined
  if (!active) return

  const coast = event.type === 'pointerup' && event.timeStamp - time < 90 && !motion?.matches
    ? Math.min(320, Math.max(-320, velocity * 180))
    : 0
  const projected = Math.min(extent.value, Math.max(0, el.scrollLeft + coast))
  const target = stops().reduce((nearest, point) =>
    Math.abs(point - projected) < Math.abs(nearest - projected) ? point : nearest, 0)
  delete el.dataset.dragging
  if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
  scrollTo(target)
}

function onPointerLeave() {
  if (drag && !drag.active) drag = undefined
}

function onClick(event: MouseEvent) {
  if (!suppressClick || event.detail === 0) return
  suppressClick = false
  event.preventDefault()
  event.stopImmediatePropagation()
}

onMounted(() => {
  motion = matchMedia('(prefers-reduced-motion: reduce)')
  resize = new ResizeObserver(measure)
  if (viewport.value) resize.observe(viewport.value)
  if (track.value) resize.observe(track.value)
  measure()
})

watch(() => props.day, () => scrollTo(0), { flush: 'post' })
watch([visible, extent, () => props.loading], () => {
  if (!visible.value || extent.value <= 1 || props.loading || hint.value !== 'new' || motion?.matches) return
  hint.value = 'shown'
  nudge = track.value?.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-24px)' }, { transform: 'translateX(0)' }],
    { duration: 660, easing: 'ease-in-out' },
  )
}, { flush: 'post' })

onScopeDispose(() => {
  resize?.disconnect()
  nudge?.cancel()
})
</script>

<template>
  <div class="carousel" :aria-hidden="loading || undefined" :inert="loading">
    <div class="carousel-clip">
      <div
        ref="viewport" class="carousel-viewport" :class="{ 'can-drag': !loading && extent > 1 }"
        role="region" aria-roledescription="carrossel" :aria-label="label" :tabindex="loading ? -1 : 0"
        data-lenis-prevent-horizontal
        @scroll.passive="measure" @keydown="onKeydown" @wheel="onWheel"
        @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="finishDrag"
        @pointercancel="finishDrag" @lostpointercapture="finishDrag" @pointerleave="onPointerLeave"
        @click.capture="onClick" @dragstart.prevent
      >
        <div ref="track" class="carousel-track"><slot /></div>
      </div>
      <span v-if="!loading && !atStart" class="edge edge-start" aria-hidden="true"></span>
      <span v-if="!loading && !atEnd" class="edge edge-end" aria-hidden="true"></span>
    </div>
    <div class="carousel-controls" :class="{ 'controls-hidden': loading || extent <= 1 }">
      <button type="button" :disabled="atStart" :aria-label="copy.previous" @click="step(-1)">
        <ChevronLeft :size="20" aria-hidden="true" />
      </button>
      <div class="carousel-status">
        <span v-if="hint !== 'dismissed'" class="drag-hint"><Hand :size="14" aria-hidden="true" />{{ copy.drag }}</span>
        <div class="progress" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }"></span></div>
      </div>
      <button type="button" :disabled="atEnd" :aria-label="copy.next" @click="step(1)">
        <ChevronRight :size="20" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.carousel { min-width: 0; margin-top: .55rem; }
.carousel-clip {
  position: relative;
  overflow: hidden;
  border-radius: .6rem;
  background: color-mix(in srgb, var(--brand-secondary) 8%, transparent);
}
.carousel-viewport {
  position: relative;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: .6rem;
  scrollbar-width: none;
}
.carousel-viewport::-webkit-scrollbar { display: none; }
.carousel-viewport:focus-visible { outline: 2px solid var(--brand-primary-hover); outline-offset: -2px; }
.carousel-viewport.can-drag { cursor: grab; }
.carousel-viewport[data-dragging] { cursor: grabbing; scroll-snap-type: none; }
.carousel-track { width: max-content; min-width: 100%; user-select: none; }
.edge {
  position: absolute;
  inset-block: 0;
  width: min(9%, 2rem);
  pointer-events: none;
}
.edge-start { left: 0; background: linear-gradient(to right, var(--board-edge), transparent); }
.edge-end { right: 0; background: linear-gradient(to left, var(--board-edge), transparent); }
.carousel-controls { display: flex; align-items: center; justify-content: center; gap: .75rem; margin-top: .35rem; }
.controls-hidden { visibility: hidden; }
.carousel-controls button {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--carousel-ink);
  border-radius: 50%;
  background: var(--ink-text);
  color: var(--carousel-ink);
  cursor: pointer;
}
.carousel-controls button:focus-visible { outline-color: var(--carousel-ink); }
.carousel-controls button:disabled { opacity: .45; cursor: default; }
.carousel-controls button:is(:hover,:focus-visible):enabled {
  background: color-mix(in srgb, var(--carousel-ink) 11%, var(--ink-text));
  box-shadow: 0 2px 6px #39225330;
}
.carousel-status { position: relative; width: min(44%, 10rem); }
.drag-hint {
  position: absolute;
  bottom: .45rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: .25rem;
  padding: .14rem .44rem;
  border-radius: 1rem;
  background: var(--ink-text);
  color: var(--carousel-ink);
  font: 700 .68rem var(--font-mono);
  white-space: nowrap;
}
.progress { overflow: hidden; height: .25rem; margin-top: 1rem; border-radius: 1rem; background: color-mix(in srgb, var(--carousel-ink) 24%, transparent); }
.progress span { display: block; height: 100%; background: var(--carousel-ink); transform-origin: left; }
</style>
