<script setup lang="ts">
import { landingCopy } from '../copy'
import { artSize, landingArt, sticker, stickerName } from '../media'
import LandingAuthActions from './LandingAuthActions.vue'

const copy = landingCopy.cta
</script>

<template>
  <section id="montar-semana" class="cta-finale" aria-labelledby="cta-title">
    <div class="finale-scene" aria-hidden="true">
      <picture>
        <source media="(max-width: 800px)" :srcset="landingArt('cta-bg-small')" v-bind="artSize('cta-bg-small')" />
        <img :src="landingArt('cta-bg')" v-bind="artSize('cta-bg')" alt="" loading="lazy" decoding="async" />
      </picture>
    </div>
    <div class="landing-shell">
      <div class="finale-layout">
        <div class="finale-copy">
          <h2 class="lp-display" id="cta-title">{{ copy.title }}</h2>
          <p>{{ copy.deck }}</p>
          <LandingAuthActions finale />
        </div>
        <div class="finale-art" aria-hidden="true">
          <img :src="landingArt('mascot/wave')" v-bind="artSize('mascot/wave')" class="finale-wave" alt="" loading="lazy" />
          <img class="finale-arrow" :src="sticker(24)" v-bind="artSize(stickerName(24))" alt="" loading="lazy" />
        </div>
      </div>
      <div id="landing-sticker-tray" class="finale-dock"></div>
    </div>
  </section>
</template>

<style scoped>
.cta-finale { position:relative; background:linear-gradient(var(--landing-bg),#151023 22%); isolation:isolate; overflow:clip; padding:clamp(2.5rem,6vw,5rem) 0 clamp(3.2rem,5vw,4.25rem); }
.finale-scene { position:absolute; inset:-2px 0; z-index:-2; display:grid; align-items:center; justify-items:center; }
.finale-scene picture { display:block; width:min(100%,1600px); }
.finale-scene img { display:block; width:100%; height:auto; mask-image:radial-gradient(ellipse at center,#000 40%,transparent 73%); opacity:.38; object-fit:contain; }
.cta-finale::before { mask-image:linear-gradient(transparent,#000 2.3rem); content:''; position:absolute; z-index:-1; inset:-2px 0; background:radial-gradient(ellipse at 37% 62%,color-mix(in srgb,var(--landing-accent) 14%,#171024),transparent 48%),linear-gradient(90deg,#151023 8%,#151023e8 50%,#15102360 78%),linear-gradient(0deg,#151023 3%,transparent 36%); }
.finale-layout { position:relative; display:grid; grid-template-columns:minmax(0,1.4fr) minmax(0,1fr); align-items:center; gap:.8rem; }
.finale-copy { container-type:inline-size; position:relative; z-index:3; min-width:0; }
.finale-copy h2 { font-size:clamp(2.3rem,5.1vw,5rem); max-width:15ch; text-wrap:balance; color:#fffaff; }
.finale-copy > p { margin:.75rem 0 1.2rem; color:#f6ecff; }
.finale-art { position:relative; min-height:16.5rem; display:grid; place-items:center; }
.finale-art > img:not(.finale-arrow) { grid-area:1/1; width:min(85%,300px); height:auto; filter:drop-shadow(0 10px 10px #080510aa); }
.finale-wave { transform:scaleX(-1) rotate(-5deg); }
.finale-arrow { position:absolute; width:clamp(3.7rem,8vw,7rem); height:auto; left:0; top:63%; transform:scaleX(-1) rotate(-12deg); }
.finale-dock { display:flex; justify-content:end; position:relative; margin-top:1.7rem; }
@media (max-width:47.99rem) {
  .finale-layout { display:block; }
  .cta-finale::before { background:linear-gradient(170deg,#151023 37%,#151023d9 65%,#151023 97%); }
  .finale-art { min-height:0; margin-top:1rem; }
  .finale-art > img:not(.finale-arrow) { width:min(42%,10rem); justify-self:end; margin-right:5%; }
  .finale-arrow { width:3.6rem; inset:16% 48% auto auto; transform:scaleX(-1) rotate(-27deg); }
  .finale-dock { margin-top:.6rem; }
}
</style>
