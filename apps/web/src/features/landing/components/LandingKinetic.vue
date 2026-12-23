<script setup lang="ts">
import { computed, ref } from 'vue'
import { landingCopy } from '../copy'
import { artSize, landingArt, sticker, stickerName, weekdays } from '../media'
import Marquee from './ui/Marquee.vue'
import ScrollBasedVelocity from './ui/ScrollBasedVelocity.vue'
const paused = ref(false)
const text = computed(() => weekdays.map(day => day.id === 'extra' ? landingCopy.week.marqueeExtra : day.short).join(' · '))
const decorations = [5, 11, 17, 19]
</script>

<template>
  <div class="kinetic">
    <ScrollBasedVelocity :paused="paused" class="lp-display" :text="text" />
    <Marquee v-model="paused">
      <template v-for="(day, index) in weekdays" :key="day.id">
        <img :src="landingArt(`stickers/${day.id}`)" v-bind="artSize(`stickers/${day.id}`)" alt="" loading="lazy" decoding="async" />
        <img v-if="index % 2 === 0" class="kinetic-sticker" :src="sticker(decorations[index / 2] ?? 5)" v-bind="artSize(stickerName(decorations[index / 2] ?? 5))" alt="" loading="lazy" decoding="async" />
      </template>
    </Marquee>
    <div class="torn-seam" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.kinetic { --marquee-bg:#d0b8fa; position:relative; box-sizing:border-box; height:var(--marquee-h); display:grid; align-content:center; gap:.15rem; padding-block:.2rem .45rem; background:var(--marquee-bg); color:#271a46; }
.kinetic::before { content:''; position:absolute; inset:auto 0 100%; height:clamp(.65rem,1.25vw,1.45rem); background:linear-gradient(var(--landing-hero-bg),var(--marquee-bg)); pointer-events:none; }
.kinetic :deep(.velocity) { font-size:clamp(1.55rem,min(6.7vw,6.6svh),5rem); }
.kinetic img { width:clamp(1.35rem,min(5vw,4svh),2.6rem); height:clamp(1.35rem,min(5vw,4svh),2.6rem); rotate:-8deg; }
img.kinetic-sticker { width:clamp(1rem,2.5vw,1.9rem); rotate:10deg; }
.kinetic .torn-seam { height:.45rem; }
@media (max-width:38rem) { img.kinetic-sticker { display:none; } }
@media (prefers-reduced-motion:reduce) { .kinetic :deep(.velocity) { font-size:clamp(.75rem,min(3.1vw,6.6svh),4.8rem); text-align:center; } }
</style>
