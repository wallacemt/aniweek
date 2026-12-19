<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { ArrowDown } from 'lucide-vue-next'
import { landingCopy as copy } from '../copy'
import { artSize, landingArt } from '../media'
import { desktopPointerQuery, motionQuery, useLandingMedia } from '../composables/useLandingMedia'
import { useNearViewport } from '../composables/useNearViewport'
import LandingAuthActions from './LandingAuthActions.vue'
import StickerScatter from './StickerScatter.vue'

defineProps<{ navigateAnchor: (event: MouseEvent) => void }>()
const hero = ref<HTMLElement>()
const visible = useNearViewport(hero)
const animate = useLandingMedia(motionQuery)
const desktop = useLandingMedia(desktopPointerQuery)

watchEffect((cleanup) => {
  const section = hero.value
  if (!section || !animate.value || !visible.value) return

  const backdrop = section.querySelector<HTMLElement>('.hero-scene picture')
  const collage = section.querySelector<HTMLElement>('.hero-art picture')
  const stickers = Array.from(section.querySelectorAll<HTMLElement>('.sticker-scatter img'))
  const hasPointer = desktop.value
  let frame = 0
  let cancelled = false
  let clearFloat: (() => void) | undefined

  function position(x: number, y: number) {
    if (backdrop) backdrop.style.transform = `translate3d(${x * -9}px,${y * -8}px,0)`
    if (collage) collage.style.transform = `translate3d(${x * 15}px,${y * 16}px,0) perspective(850px) rotateX(${y * -4}deg) rotateY(${x * 5}deg)`
    stickers.forEach((sticker, index) => {
      const depth = 18 + 5 * index
      sticker.style.translate = `${x * depth}px ${y * depth}px`
    })
  }

  function pointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const { left, top, width, height } = section!.getBoundingClientRect()
    position(2 * (event.clientX - left) / width - 1, 2 * (event.clientY - top) / height - 1)
  }
  function reset() { position(0, 0) }
  function scroll() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const { top, height } = section!.getBoundingClientRect()
      position(0, Math.max(-1, Math.min(1, -top / height)))
    })
  }

  if (hasPointer) {
    section.addEventListener('pointermove', pointer, { passive: true })
    section.addEventListener('pointerleave', reset)
  } else {
    window.addEventListener('scroll', scroll, { passive: true })
    scroll()
  }

  void import('gsap').then(({ gsap }) => {
    if (cancelled) return
    const context = gsap.context(() => {
      stickers.forEach((sticker, index) => {
        gsap.fromTo(sticker, { '--hero-float': '0px' }, {
          '--hero-float': `${-7 - 2 * index}px`, duration: 2.2 + .35 * index, delay: .18 * index,
          ease: 'sine.inOut', yoyo: true, repeat: -1,
        })
      })
    }, section)
    clearFloat = () => context.revert()
  }).catch(() => { /* As camadas do hero seguem disponíveis sem a flutuação. */ })

  cleanup(() => {
    cancelled = true
    clearFloat?.()
    cancelAnimationFrame(frame)
    section.removeEventListener('pointermove', pointer)
    section.removeEventListener('pointerleave', reset)
    window.removeEventListener('scroll', scroll)
    backdrop?.style.removeProperty('transform')
    collage?.style.removeProperty('transform')
    stickers.forEach((sticker) => sticker.style.removeProperty('translate'))
  })
})

const pieces = [
  { id: 1, x: '3%', y: '3%', angle: -16, size: 60 },
  { id: 6, x: '88%', y: '9%', angle: 14, size: 72 },
  { id: 12, x: '72%', y: '85%', angle: -12, size: 62 },
]
</script>

<template>
  <section ref="hero" class="landing-hero min-h-[calc(100svh-var(--marquee-h))]" aria-labelledby="landing-title">
    <div class="hero-scene" aria-hidden="true">
      <picture>
        <source media="(max-width: 700px)" :srcset="landingArt('hero-bg-small')" v-bind="artSize('hero-bg-small')" />
        <img :src="landingArt('hero-bg')" v-bind="artSize('hero-bg')" alt="" decoding="async" />
      </picture>
    </div>
    <div class="landing-shell hero-layout">
      <div class="hero-copy">
        <p class="dateline">{{ copy.hero.kicker }}</p>
        <h1 class="lp-display" id="landing-title" tabindex="-1">{{ copy.hero.title }}</h1>
        <ul class="hero-labels" :class="{ rotating: visible }" tabindex="0">
          <li v-for="word in copy.hero.words" :key="word">{{ word }}</li>
        </ul>
        <p class="hero-deck">{{ copy.hero.deck }}</p>
        <LandingAuthActions />
        <a class="hero-jump" href="#temporada" @click="navigateAnchor"><ArrowDown :size="16" aria-hidden="true" />{{ copy.hero.jump }}</a>
      </div>
      <div class="hero-art">
        <picture>
          <source media="(max-width: 430px)" :srcset="landingArt('hero-collage-small')" v-bind="artSize('hero-collage-small')" />
          <img class="hero-collage" :src="landingArt('hero-collage')" v-bind="artSize('hero-collage')"
            :alt="copy.hero.art" fetchpriority="high" decoding="async" />
        </picture>
        <StickerScatter :pieces="pieces" eager />
      </div>
    </div>
  </section>
</template>

<style scoped>
.landing-hero { position:relative; isolation:isolate; overflow:clip; background:var(--landing-hero-bg); display:grid; align-items:center; }
.hero-scene { position:absolute; z-index:-2; inset:0; display:flex; justify-content:end; align-items:center; overflow:hidden; mask-image:linear-gradient(90deg,transparent,#000 50%); }
.hero-scene picture { display:block; width:min(100%,1400px); mask-image:linear-gradient(transparent,#000 13%,#000 72%,transparent); }
.hero-scene img { display:block; width:100%; height:auto; opacity:.76; mask-image:linear-gradient(90deg,transparent,#000 25%); }
.hero-layout { position:relative; display:grid; grid-template-columns:minmax(0,1.12fr) minmax(0,1fr); gap:clamp(.65rem,2vw,1.8rem); align-items:center; padding-block:clamp(5.75rem,11svh,8rem) clamp(1.25rem,3svh,2.75rem); }
.landing-hero::before { content:''; position:absolute; z-index:-1; inset:0; background:linear-gradient(0deg,var(--landing-hero-bg),transparent 28%),linear-gradient(90deg,#100b1b 30%,#110c21be 50%,transparent 68%); pointer-events:none; }
.hero-copy { position:relative; z-index:3; min-width:0; }
.hero-copy h1 { margin:.5rem 0 .7rem; font-size:clamp(3.1rem,min(6.75vw,12svh),7rem); color:#fffaff; text-wrap:balance; }
.dateline { color:#f3e5ff; font:700 .83rem var(--font-mono); }
.hero-labels { display:flex; flex-wrap:wrap; gap:.55rem; width:fit-content; max-width:100%; padding:.45rem .15rem; border-radius:.3rem; }
.hero-labels li { display:grid; place-items:center; max-width:100%; color:#201539; background:#e1ccff; font-size:clamp(.72rem,1.16vw,1rem); font-weight:800; padding:.35rem .65rem; transform:rotate(var(--angle)); clip-path:polygon(0 0,100% 3%,97% 30%,100% 60%,98% 98%,0 100%,3% 70%,0 45%,3% 20%); }
.hero-labels li:nth-child(1) { --angle:-4deg; }
.hero-labels li:nth-child(2) { --angle:3deg; background:repeating-linear-gradient(135deg,#c6f6e6 0 6px,#b6efdd 6px 12px); }
.hero-labels li:nth-child(3) { --angle:-2deg; background:#ffdfb0; }
.hero-deck { max-width:38ch; margin:.8rem 0 .9rem; color:#f3ecff; }
.hero-jump { display:inline-flex; align-items:center; gap:.5rem; margin-top:.65rem; color:#ede0ff; font-size:.84rem; text-decoration:underline; text-underline-offset:.3em; }
.hero-jump { transition:color 150ms ease-out; }
.hero-jump:is(:hover,:focus-visible) { color:var(--landing-accent); }
.hero-jump:active { transform:scale(.98); }
.hero-art { position:relative; width:100%; min-width:0; }
.hero-art picture { display:grid; justify-items:center; }
.hero-collage { display:block; width:100%; max-height:57svh; height:auto; object-fit:contain; transform:rotate(-4deg); filter:drop-shadow(0 20px 24px #05030bc0); }
@media (prefers-reduced-motion:no-preference) {
  .hero-scene picture,.hero-art picture,.hero-art :deep(.sticker-scatter img) { will-change:transform; }
  .hero-art :deep(.sticker-scatter img) { transform:translateY(var(--hero-float,0px)); }
  .hero-labels li { animation:hero-highlight 9s ease-in-out infinite paused; }
  .hero-labels li:nth-child(2) { animation-delay:-6s; }
  .hero-labels li:nth-child(3) { animation-delay:-3s; }
  .hero-labels.rotating:not(:hover):not(:focus-within) li { animation-play-state:running; }
}
@keyframes hero-highlight {
  0%, 32%, 100% { transform:rotate(var(--angle)); }
  7%, 25% { transform:translateY(-.2rem) rotate(var(--angle)) scale(1.07); }
}
@media (max-width:47.99rem) {
  .hero-layout { grid-template-columns:minmax(0,1fr); gap:.6rem; padding-block:5.25rem 1.25rem; }
  .landing-hero::before { background:linear-gradient(var(--landing-hero-bg) 8%,#100b20ee 45%,transparent 74%,var(--landing-hero-bg)); }
  .hero-scene { align-items:end; mask-image:none; }
  .hero-copy h1 { font-size:clamp(2.5rem,10.3vw,4.8rem); text-wrap:initial; }
  .hero-art { width:min(100%,23rem); margin-inline:auto; }
  .hero-collage { max-height:clamp(9rem,25svh,17.5rem); }
  .hero-art :deep(.sticker-scatter img) { width:clamp(1.35rem,6vw,2.5rem); }
}
</style>
