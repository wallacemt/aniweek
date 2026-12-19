<script setup lang="ts">
import { computed, ref } from 'vue'
import { landingCopy } from '../copy'
import { artSize, landingArt, sticker } from '../media'
import { useNearViewport } from '../composables/useNearViewport'
import DotPattern from './ui/DotPattern.vue'
import NumberTicker from './ui/NumberTicker.vue'

const props = defineProps<{
  status: 'loading' | 'ready' | 'error';
  total: number; average: number | null; genres: number; common: string;
  days: { id: string; label: string; short: string; count: number }[]
}>()
const copy = landingCopy.week
const metrics = computed(() => [
  { label: copy.total, value: props.total },
  { label: copy.average, value: props.average, decimals: 1 },
  { label: copy.genres, value: props.genres },
])
const panel = ref<HTMLElement>()
const seen = useNearViewport(panel, '0px', true)
const maximum = computed(() => Math.max(1, ...props.days.map(({ count }) => count)))
</script>

<template>
  <section ref="panel" class="season-metrics" :class="{ seen }" :aria-busy="status === 'loading'" aria-labelledby="metrics-title">
    <DotPattern />
    <header>
      <h3 class="lp-display" id="metrics-title">{{ copy.metrics }}</h3>
      <img :src="sticker(18)" v-bind="artSize('stickers/sticker-18')" alt="" loading="lazy" />
    </header>
    <div class="metrics-layout">
      <dl class="scoreboard">
        <div v-for="metric in metrics" :key="metric.label">
          <dt>{{ metric.label }}</dt>
          <dd class="lp-display">
            <span v-if="status === 'loading'" class="metric-placeholder lp-shimmer" aria-hidden="true"></span>
            <NumberTicker v-else-if="status === 'ready' && metric.value !== null" :value="metric.value" :decimals="metric.decimals" />
            <span v-else>—</span>
          </dd>
        </div>
      </dl>
      <figure class="day-chart">
        <figcaption>{{ copy.chart }}</figcaption>
        <ul>
          <li v-for="day in days" :key="day.id" :aria-label="status === 'ready' ? day.label + ' · ' + copy.premieres(day.count) : day.label">
            <span v-if="status === 'loading'" class="count-placeholder lp-shimmer" aria-hidden="true"></span>
            <span v-else>{{ status === 'ready' ? day.count : '—' }}</span>
            <span class="bar-space" aria-hidden="true"><i v-if="status === 'ready'" :style="{ height: day.count / maximum * 100 + '%' }"></i>
              <span v-else-if="status === 'loading'" class="chart-placeholder lp-shimmer"></span></span>
            <img :src="landingArt('stickers/' + day.id)" v-bind="artSize('stickers/' + day.id)" alt="" loading="lazy" />
            <span :title="day.label">{{ day.short }}</span>
          </li>
        </ul>
      </figure>
    </div>
    <p class="common">{{ copy.common }}
      <strong :class="{ 'lp-shimmer': status === 'loading' }">{{ status === 'loading' ? ' ' : common || '—' }}</strong>
    </p>
    <p class="metric-source">{{ copy.source }}</p>
  </section>
</template>

<style scoped>
.season-metrics { position:relative; isolation:isolate; border-radius:.45rem 1.2rem .45rem .45rem; color:#fff5ff; padding:clamp(1.25rem,2.5vw,2rem); background:radial-gradient(ellipse at 93% 1%,color-mix(in srgb,var(--landing-accent) 29%,#1c132b),transparent 75%),#211732; }
header { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
h3 { font-size:clamp(1.25rem,3vw,1.95rem); }
header img { width:clamp(2rem,5vw,3.75rem); height:auto; transform:rotate(10deg); }
.metrics-layout { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); gap:1.1rem 2rem; align-items:center; }
.scoreboard { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1rem; }
.scoreboard > div { display:flex; flex-direction:column-reverse; justify-content:flex-end; gap:.25rem; }
dt,figcaption,.common { font:700 .73rem var(--font-mono); }
dd { font-size:clamp(1.65rem,4.6vw,4.6rem); min-height:1.06em; color:var(--landing-accent); }
.day-chart ul { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:.25rem; margin-top:.45rem; }
.day-chart li { display:grid; justify-items:center; gap:.22rem; font:700 .64rem/1 var(--font-mono); }
.day-chart img { width:clamp(1rem,3.5vw,2rem); height:auto; }
.bar-space { display:flex; width:min(65%,1.65rem); height:3.5rem; align-items:flex-end; }
.bar-space i { display:block; width:100%; border-radius:.2rem .2rem 0 0; background:var(--landing-accent); transform-origin:bottom; }
.common { margin-top:.85rem; }
.common strong { display:inline-grid; min-height:1.45rem; min-width:3.2rem; align-items:center; margin-left:.35rem; color:#1f1432; background:var(--landing-accent); padding:.18rem .45rem; border-radius:.25rem; }
.metric-source { color:#e8dcf1; font-size:.75rem; margin-top:.5rem; }
@media (prefers-reduced-motion:no-preference) {
  .bar-space i { transform:scaleY(0); opacity:0; transition:transform .7s ease-out,opacity .5s; }
  .seen .bar-space i { transform:scaleY(1); opacity:1; }
}
.metric-placeholder { display:block; width:1.35em; max-width:100%; height:.76em; margin-block:.15em; }
.count-placeholder { display:block; align-self:center; width:1.2em; height:1em; }
.chart-placeholder { width:100%; height:65%; }
.day-chart li:nth-child(even) .chart-placeholder { height:35%; }
.common .lp-shimmer { background:#a590bc45; }
@media (max-width:53rem) { .metrics-layout { grid-template-columns:1fr; } }
</style>
