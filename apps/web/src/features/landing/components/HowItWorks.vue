<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useNearViewport } from '../composables/useNearViewport'
import { motionQuery, useLandingMedia } from '../composables/useLandingMedia'
import { landingCopy } from '../copy'
import { artSize, landingArt, statuses, sticker, stickerName } from '../media'

const copy = landingCopy.how
const steps = computed(() => [
  { ...copy.steps[0], art: 'step-1-search', mascot: 'side', sticker: 10 },
  { ...copy.steps[1], art: 'step-2-plan', mascot: 'plan', sticker: 13 },
  { ...copy.steps[2], art: 'step-3-watch', mascot: 'back', sticker: 22 },
])
const last = ref<HTMLElement>()
const visible = useNearViewport(last)
const animate = useLandingMedia(motionQuery)
const state = ref(0)
watchEffect((cleanup) => {
  if (!visible.value || !animate.value) return
  if (state.value >= 2) return
  const interval = window.setTimeout(() => { state.value++ }, 1580)
  cleanup(() => clearTimeout(interval))
})
</script>

<template>
  <section id="how" tabindex="-1" class="landing-section how" aria-labelledby="how-title">
    <div class="landing-shell">
      <header class="landing-section-head"><h2 class="lp-display" id="how-title">{{ copy.title }}</h2></header>
      <ol ref="last" class="timeline" data-timeline>
        <li v-for="(step,i) in steps" :key="step.art" class="timeline-step" :style="{ '--entry-tilt': (i % 2 ? 8 : -8) + 'deg' }">
          <span class="timeline-marker" aria-hidden="true">0{{ i + 1 }}</span>
          <div class="timeline-copy">
            <h3 class="lp-display">{{ step.title }}</h3>
            <p>{{ step.text }}</p>
            <div v-if="i === 2" class="timeline-status">
              <span v-for="(item, index) in statuses.slice(0, 3)" :key="item.id" :class="{ active: animate && index === state }">
                <img :src="landingArt(`stickers/${item.id}`)" v-bind="artSize(`stickers/${item.id}`)" alt="" aria-hidden="true" loading="lazy" decoding="async" />
                {{ item.label }}
              </span>
            </div>
          </div>
          <div class="timeline-art" data-step-art>
            <img :src="landingArt(step.art)" v-bind="artSize(step.art)" alt="" aria-hidden="true" loading="lazy" decoding="async" />
            <img class="timeline-cat" :src="landingArt(`mascot/${step.mascot}`)" v-bind="artSize(`mascot/${step.mascot}`)" alt="" aria-hidden="true" loading="lazy" decoding="async" />
            <img class="timeline-sticker" :src="sticker(step.sticker)" v-bind="artSize(stickerName(step.sticker))" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          </div>
        </li>
        <li class="timeline-end">
          <span class="timeline-marker" aria-hidden="true">★</span>
          <img :src="landingArt('empty/museum')" v-bind="artSize('empty/museum')" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <div><h3 class="lp-display">{{ copy.museum }}</h3><p>{{ copy.collection }}</p></div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.how { background:linear-gradient(0deg,#100c17,transparent 9%),radial-gradient(ellipse at 85% 55%,#241930,transparent 58%),#100c17; }
.timeline { position:relative; display:grid; gap:1rem; list-style:none; margin:0; padding:0; counter-reset:step; }
.timeline::before { content:''; position:absolute; inset:1.35rem auto 3rem 50%; width:3px; background:repeating-linear-gradient(#ddc5ff 0 10px,#977bc5 10px 16px); transform:scaleY(var(--trail,1)); transform-origin:top; }
.timeline-step,.timeline-end { position:relative; display:grid; align-items:center; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:clamp(3.2rem,8vw,7rem); min-height:12rem; }
.timeline-marker { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%) rotate(-6deg); display:grid; place-items:center; width:2.2rem; aspect-ratio:1; background:#ceb4fb; color:#26153d; z-index:1; border-radius:.3rem; font:800 .8rem var(--font-mono); }
.timeline-copy { max-width:28rem; justify-self:end; width:100%; }
.timeline-copy h3,.timeline-end h3 { font-size:clamp(1.6rem,3.1vw,3.1rem); }
.timeline-copy p,.timeline-end p { color:var(--landing-muted); margin-top:.55rem; }
.timeline-step:nth-child(even) .timeline-copy { grid-column:2; grid-row:1; justify-self:start; }
.timeline-step:nth-child(even) .timeline-art { grid-column:1; grid-row:1; justify-self:end; }
.timeline-art { position:relative; width:min(100%,17.5rem); rotate:var(--entry-tilt); }
.timeline-art > img { height:auto; }
.timeline-art > img:first-child { width:100%; }
.timeline-cat,.timeline-sticker { position:absolute; }
.timeline-cat { right:-5%; bottom:1%; width:34%; rotate:-12deg; }
.timeline-sticker { top:14%; left:-2%; width:19%; rotate:13deg; }
.timeline-status { display:flex; flex-wrap:wrap; gap:.25rem; margin-top:.8rem; }
.timeline-status span { display:grid; justify-items:center; gap:.15rem; background:#2d2140; padding:.25rem; color:#f3eaff; border:1px solid #786392; border-radius:.35rem; font:.69rem var(--font-mono); }
.timeline-status img { width:30px; height:auto; }
.timeline-status .active { background:#d7bafc; color:#22133c; }
.timeline-end { min-height:8rem; }
.timeline-end img { justify-self:end; width:122px; height:auto; }
@media (max-width:47.99rem) {
  .timeline::before { left:1rem; }
  .timeline-marker { left:1rem; }
  .timeline-step,.timeline-end { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,.92fr); gap:1.25rem; padding-left:2.55rem; min-height:8.5rem; }
  .timeline-step:nth-child(even) .timeline-copy,.timeline-step:nth-child(even) .timeline-art { grid-column:auto; grid-row:auto; }
  .timeline-copy h3,.timeline-end h3 { font-size:1.28rem; }
  .timeline-copy p,.timeline-end p { font-size:.84rem; }
  .timeline-status span { font-size:.59rem; }
  .timeline-end img { grid-column:2; grid-row:1; }
  .timeline-end div { grid-column:1; grid-row:1; }
}
@media (max-width:30rem) {
  .timeline-step,.timeline-end { grid-template-columns:minmax(0,1fr); }
  .timeline-art,.timeline-end img { width:min(65%,11rem); justify-self:center; }
  .timeline-step:nth-child(even) .timeline-art { justify-self:center; }
  .timeline-end img { grid-column:1; grid-row:2; }
}
</style>
