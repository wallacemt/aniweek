<script setup lang="ts">
import { ref } from 'vue'
import { artSize, landingArt, weekdays } from '../../media'
import { landingCopy } from '../../copy'

defineProps<{ counts?: number[] }>()

const selected = defineModel<number>({ required: true })
const dock = ref<HTMLElement>()

function navigate(event: KeyboardEvent) {
  const last = weekdays.length - 1
  const next = {
    ArrowLeft: (selected.value + last) % weekdays.length,
    ArrowRight: (selected.value + 1) % weekdays.length,
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  selected.value = next
  dock.value?.querySelectorAll('button')[next]?.focus()
}
</script>

<template>
  <div ref="dock" class="dock" role="tablist" :aria-label="landingCopy.week.day" data-lenis-prevent
    @keydown="navigate">
    <button v-for="(day, index) in weekdays" :id="`dia-${day.id}`" :key="day.id" type="button"
      role="tab" aria-controls="estreias-dia" :aria-label="counts ? day.label + ' · ' + landingCopy.week.premieres(counts[index] ?? 0) : day.label" :aria-selected="selected === index"
      :tabindex="selected === index ? 0 : -1" @click="selected = index">
      <img :src="landingArt(`stickers/${day.id}`)" alt="" aria-hidden="true" v-bind="artSize(`stickers/${day.id}`)" loading="lazy" decoding="async" />
      {{ day.short }}
      <span v-if="counts" class="count" aria-hidden="true">{{ counts[index] }}</span>
    </button>
  </div>
</template>

<style scoped>
.dock { display:flex; align-items:end; gap:.5rem; padding:1.1rem .4rem .65rem; overflow-x:auto; scrollbar-color:#8878ba #171322; }
button { position:relative; display:grid; justify-items:center; gap:.35rem; flex:0 0 clamp(3.65rem, 9vw, 5rem); padding:.32rem .15rem .4rem; background:#262039; border:1px solid #57506c; border-radius:.35rem .35rem .8rem .8rem; color:#f8edff; font:700 .72rem var(--font-mono); cursor:pointer; }
button[aria-selected="true"] { background:#e4d8ff; color:#261845; border-color:#e4d8ff; }
img { width:2.35rem; height:auto; }
.count { position:absolute; top:.18rem; right:.18rem; min-width:1.25rem; border-radius:2rem; padding:.12rem .18rem; background:var(--landing-accent); color:#221332; }
button:is(:hover,:focus-visible) { background:#332a47; box-shadow:0 2px 6px #0005; }
button[aria-selected="true"]:is(:hover,:focus-visible) { background:#eee5ff; }
</style>
