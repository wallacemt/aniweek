<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref } from 'vue'
import { landingCopy } from '../copy'
import { artSize, sticker, stickerName } from '../media'

const props = defineProps<{ page: HTMLElement | null }>()
const copy = landingCopy.cta
const storageKey = 'aw:landing:stickers:v1'
const palette = [1, 2, 3, 4, 6, 9, 14, 15, 17, 18]
const size = 60
type Position = { id: number; x: number; y: number }
type Piece = Position & { key: number }
const pieces = ref<Piece[]>([])
const layers = computed(() => pieces.value.map((piece, index) => ({ piece, index })).sort((a, b) => a.piece.key - b.piece.key))
const active = ref<number>()
const settling = ref<number>()
const bounds = ref({ width: 360, height: 800 })
let key = 0
let observer: ResizeObserver | undefined
let hoverFrame = 0
let bounceTimer = 0
let pressTimer = 0
let pending: { id: number; x: number; y: number } | undefined
let drag: { source: HTMLElement; item: Piece; id: number; clientX: number; clientY: number; xOffset: number; yOffset: number; fresh: boolean; moved: boolean; origin: Position } | undefined

function measure() {
  if (props.page) bounds.value = { width: props.page.clientWidth, height: props.page.offsetHeight }
}
function clamp(n: number, maximum: number) {
  return Math.min(Math.max(0, maximum), Math.max(0, n))
}
function pixels(piece: Position) {
  const { width, height } = bounds.value
  return { x: clamp(piece.x * width, width - size), y: clamp(piece.y * width, height - size) }
}
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(pieces.value.map(({ id, x, y }) => ({ id, x, y }))))
  } catch { /* O arrasto continua em memória quando o navegador bloqueia o armazenamento. */ }
}
function valid(item: unknown): item is Position {
  if (typeof item !== 'object' || item === null || !('id' in item && 'x' in item && 'y' in item)) return false
  return typeof item.id === 'number' && palette.includes(item.id)
    && typeof item.x === 'number' && Number.isFinite(item.x)
    && typeof item.y === 'number' && Number.isFinite(item.y)
}

function position() {
  if (!drag || !props.page) return
  const box = props.page.getBoundingClientRect()
  const { width, height } = bounds.value
  drag.item.x = clamp(drag.clientX - box.left - drag.xOffset, width - size) / width
  drag.item.y = clamp(drag.clientY - box.top - drag.yOffset, height - size) / width
}
function follow() {
  if (!drag) return
  const edge = 75
  const distance = drag.clientY > innerHeight - edge ? drag.clientY - innerHeight + edge : Math.min(0, drag.clientY - edge)
  if (drag.moved && distance) window.scrollBy({ top: distance / 6, behavior: 'instant' })
  position()
  hoverFrame = requestAnimationFrame(follow)
}

function begin(event: PointerEvent, source: HTMLElement, id: number, piece?: Piece) {
  if (drag) return
  measure()
  const rect = source.getBoundingClientRect()
  const item = piece ?? { id, key: ++key, x: 0, y: 0 }
  // A ordem do DOM também define qual adesivo fica por cima.
  const next = pieces.value.filter((current) => current.key !== item.key)
  pieces.value = [...next, item]
  const placed = pieces.value.at(-1)
  if (!placed) return
  drag = {
    source, item: placed, id: event.pointerId, clientX: event.clientX, clientY: event.clientY,
    xOffset: piece ? event.clientX - rect.left : size / 2,
    yOffset: piece ? event.clientY - rect.top : size / 2,
    fresh: !piece, moved: false, origin: { id, x: item.x, y: item.y },
  }
  active.value = item.key
  source.setPointerCapture(event.pointerId)
  follow()
}

function start(event: PointerEvent, id: number, piece?: Piece) {
  const source = event.currentTarget
  if (!(source instanceof HTMLElement) || event.button !== 0 || drag || pending) return
  if (event.pointerType === 'touch') {
    // Um toque em movimento continua sendo scroll. Segurar ativa o arrasto.
    pending = { id: event.pointerId, x: event.clientX, y: event.clientY }
    pressTimer = window.setTimeout(() => {
      pending = undefined
      if (source.isConnected) begin(event, source, id, piece)
    }, 260)
    return
  }
  begin(event, source, id, piece)
}
function cancelPress() {
  pending = undefined
  clearTimeout(pressTimer)
}
function move(event: PointerEvent) {
  if (pending?.id === event.pointerId && Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 8) cancelPress()
  if (drag?.id !== event.pointerId) return
  drag.moved ||= Math.hypot(event.clientX - drag.clientX, event.clientY - drag.clientY) > 0
  drag.clientX = event.clientX
  drag.clientY = event.clientY
}
function holdScroll(event: TouchEvent) {
  if (drag && event.cancelable) event.preventDefault()
}
function remove(piece: Piece) {
  pieces.value = pieces.value.filter(({ key: current }) => current !== piece.key)
  persist()
}
function finish(cancelled: boolean) {
  if (!drag) return
  const { item, fresh, moved, source, id, origin } = drag
  if (!cancelled) position()
  drag = undefined
  active.value = undefined
  cancelAnimationFrame(hoverFrame)
  if (source.hasPointerCapture(id)) source.releasePointerCapture(id)
  if (cancelled || (fresh && !moved)) {
    if (fresh) remove(item)
    else Object.assign(item, origin)
    return
  }
  settling.value = item.key
  clearTimeout(bounceTimer)
  bounceTimer = window.setTimeout(() => { settling.value = undefined }, 250)
  persist()
}
function end(event: PointerEvent) {
  if (pending?.id === event.pointerId) cancelPress()
  if (drag?.id === event.pointerId) finish(event.type !== 'pointerup')
}
function clear() {
  finish(true)
  cancelPress()
  pieces.value = []
  persist()
}

onMounted(() => {
  measure()
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved)) pieces.value = saved.filter(valid).map((item) => ({ ...item, key: ++key }))
  } catch { /* Um valor inválido deixa a mesa vazia. */ }
  observer = new ResizeObserver(measure)
  if (props.page) observer.observe(props.page)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  window.addEventListener('lostpointercapture', end)
  window.addEventListener('touchmove', holdScroll, { passive: false })
})
onScopeDispose(() => {
  finish(true)
  cancelPress()
  clearTimeout(bounceTimer)
  observer?.disconnect()
  window.removeEventListener('pointermove', move)
  window.removeEventListener('pointerup', end)
  window.removeEventListener('pointercancel', end)
  window.removeEventListener('lostpointercapture', end)
  window.removeEventListener('touchmove', holdScroll)
})
</script>
<template>
  <Teleport defer to="#landing-sticker-tray">
    <details class="sticker-tray">
      <summary>{{ copy.tray }}</summary>
      <div class="tray-content">
        <p>{{ copy.instructions }} <span class="touch-hint">{{ copy.touch }}</span></p>
        <div class="tray-pieces" aria-hidden="true" :class="{ grabbing: active !== undefined }">
          <span v-for="id in palette" :key="id" @pointerdown="start($event, id)" @contextmenu.prevent>
            <img :src="sticker(id)" v-bind="artSize(stickerName(id))" alt="" loading="lazy" draggable="false" />
          </span>
        </div>
      </div>
    </details>
  </Teleport>
  <div class="sticker-table" aria-hidden="true">
    <span v-for="{ piece, index } in layers" :key="piece.key" class="placed"
      :class="{ held: active === piece.key, settling: settling === piece.key }"
      :style="{ left: pixels(piece).x + 'px', top: pixels(piece).y + 'px', zIndex: index + 1 }"
      @pointerdown="start($event, piece.id, piece)" @dblclick="remove(piece)" @contextmenu.prevent>
      <img :src="sticker(piece.id)" v-bind="artSize(stickerName(piece.id))" alt="" draggable="false" />
    </span>
  </div>
  <button v-if="pieces.length" class="clear-stickers" type="button" @click="clear">{{ copy.clear }}</button>
</template>

<style scoped>
.sticker-table { position:absolute; inset:0; z-index:70; pointer-events:none; overflow:clip; }
.placed,.tray-pieces span { display:grid; place-items:center; width:60px; height:60px; cursor:grab; user-select:none; -webkit-touch-callout:none; }
.placed { position:absolute; pointer-events:auto; }
.placed img,.tray-pieces img { display:block; max-width:100%; max-height:100%; width:auto; height:auto; pointer-events:none; }
.placed img { filter:drop-shadow(1px 3px 2px #09051295); }
.held,.tray-pieces.grabbing span { touch-action:none; cursor:grabbing; }
.held img { filter:drop-shadow(3px 9px 6px #090512bc); transform:rotate(-9deg) scale(1.08); }
.settling img { animation:settle .25s ease-out; }
.sticker-tray { width:fit-content; max-width:100%; color:#f7eefe; }
.sticker-tray summary { width:fit-content; margin-inline-start:auto; cursor:pointer; padding:.45rem .75rem; border:1px solid #c9b1ed55; border-radius:2rem; background:#211832; font-size:.78rem; }
.tray-content { margin-top:.6rem; padding:clamp(1.25rem,2.5vw,2rem); border-radius:.65rem; background:#160f25ee; }
.sticker-tray p { font-size:.83rem; }
.touch-hint { display:none; }
@media (pointer:coarse) { .touch-hint { display:inline; } }
.tray-pieces { display:flex; flex-wrap:wrap; gap:.25rem; padding-top:.25rem; }
.tray-pieces span { width:clamp(2rem,4vw,2.65rem); height:clamp(2rem,4vw,2.65rem); }
.clear-stickers { position:fixed; z-index:75; left:max(.45rem,env(safe-area-inset-left)); bottom:max(.55rem,env(safe-area-inset-bottom)); padding:.65rem .8rem; border-radius:2rem; border:1px solid #a58aba; background:#211530; color:white; font-weight:700; font-size:.75rem; cursor:pointer; }
.clear-stickers:is(:hover,:focus-visible) { background:#312043; box-shadow:0 2px 8px #0005; }
@keyframes settle { 35% { transform:translateY(-5px) scale(1.04); } }
@media (prefers-reduced-motion:reduce) { .held img { transform:none; } }
</style>
