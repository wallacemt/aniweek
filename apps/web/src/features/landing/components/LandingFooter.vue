<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref } from 'vue'
import { ArrowUp } from 'lucide-vue-next'
import { calendarApi } from '../../calendar/api'
import { useThemeStore } from '../../../stores/theme'
import { landingCopy as copy } from '../copy'
import { artSize, landingArt } from '../media'
import AppWordmark from './AppWordmark.vue'
import CtaButton from './CtaButton.vue'
import LocaleSwitcher from '../../../components/LocaleSwitcher.vue'

defineProps<{ navigateAnchor: (event: MouseEvent) => void; scrollToTop: () => void }>()
const theme = useThemeStore()
const art = computed(() => 'seasons/' + theme.season.toLowerCase())
const year = ref<number>()
let mounted = true
onMounted(() => {
  void calendarApi.getCurrentSeason().then((season) => {
    if (mounted) year.value = season.year
  }).catch(() => { /* O chip depende da temporada publicada pelo servidor. */ })
})
onScopeDispose(() => { mounted = false })
</script>

<template>
  <footer class="landing-footer">
    <div class="footer-content">
      <div class="footer-art" aria-hidden="true">
        <img :src="landingArt(art)" v-bind="artSize(art)" alt="" loading="lazy" decoding="async" />
      </div>
      <div class="landing-shell footer-inner">
        <div class="sleeping-cat" aria-hidden="true">
          <img :src="landingArt('mascot/sleep')" v-bind="artSize('mascot/sleep')" alt="" loading="lazy" />
          <img class="peek" :src="landingArt('mascot/front')" v-bind="artSize('mascot/front')" alt="" loading="lazy" />
        </div>
        <div class="footer-lead">
          <LocaleSwitcher />
          <p v-if="year" class="season-chip">{{ copy.footer.current }} · {{ copy.footer.seasons[theme.season] }} {{ year }}</p>
          <CtaButton variant="secondary" @click="scrollToTop">
            {{ copy.top }}
            <template #arrow><ArrowUp aria-hidden="true" /></template>
          </CtaButton>
        </div>
        <nav class="footer-links" :aria-label="copy.footer.title">
          <div><h2>{{ copy.footer.product }}</h2>
            <a v-for="link in copy.nav.links" :key="link.id" :href="'#' + link.id" @click="navigateAnchor">{{ link.label }}</a>
          </div>
          <div><h2>{{ copy.footer.project }}</h2>
            <a href="https://github.com/wallacemt/aniweek">{{ copy.auth.github }}</a>
            <RouterLink :to="{ name: 'help' }">{{ copy.footer.help }}</RouterLink>
          </div>
          <div><h2>{{ copy.footer.legal }}</h2>
            <RouterLink :to="{ name: 'privacy', hash: '#privacidade' }">{{ copy.footer.privacy }}</RouterLink>
            <RouterLink :to="{ name: 'privacy', hash: '#termos' }">{{ copy.footer.terms }}</RouterLink>
          </div>
        </nav>
      </div>
    </div>
    <div class="footer-wordmark"><AppWordmark size="display" /></div>
  </footer>
</template>

<style scoped>
.landing-footer { position:relative; z-index:1; isolation:isolate; background:linear-gradient(#151023 0%,#1c1232 56%,var(--landing-bg)); color:#fff6ff; }
.footer-content { position:relative; isolation:isolate; padding-bottom:clamp(1rem,4vw,3.5rem); }
.footer-art {
  position:absolute;
  inset:0;
  z-index:-1;
  pointer-events:none;
  mask-image:linear-gradient(90deg,transparent,#000 55%),
    linear-gradient(180deg,transparent,#000 28%,#000 58%,transparent);
  mask-composite:intersect;
}
.footer-art img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.42; }
.footer-inner { position:relative; display:grid; grid-template-columns:1fr 1.15fr; align-items:start; gap:1.35rem 2rem; padding-top:3.5rem; }
.sleeping-cat { position:absolute; top:-2.6rem; right:var(--landing-gutter); width:6.8rem; display:grid; place-items:end center; }
.sleeping-cat img { display:block; grid-area:1/1; width:100%; height:auto; }
.sleeping-cat .peek { width:65%; opacity:0; }
@media (hover:hover) {
  .sleeping-cat:hover img:first-child { opacity:0; }
  .sleeping-cat:hover .peek { opacity:1; }
}
.footer-lead { display:grid; gap:.75rem; justify-items:start; }
.season-chip { font:700 .78rem var(--font-mono); background:#2b1d40; color:#fff5ff; padding:.35rem .65rem; border-radius:2rem; }
.footer-links { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.85rem; }
.footer-links h2 { font-size:.96rem; margin-bottom:.25rem; }
.footer-links a { display:block; width:fit-content; padding:.16rem 0; color:#f2e7f9; font-size:.87rem; }
.footer-links a { transition:color 150ms ease-out; }
.footer-links a:is(:hover,:focus-visible) { color:var(--landing-accent); }
.footer-wordmark { display:grid; justify-items:center; overflow:clip; line-height:0; }
@media (max-width:47.99rem) {
  .footer-inner { grid-template-columns:1fr; gap:1.2rem; padding-top:3.3rem; }
  .sleeping-cat { width:5.2rem; top:-2rem; }
  .footer-links { gap:.45rem; }
}
</style>
