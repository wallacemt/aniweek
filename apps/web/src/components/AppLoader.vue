<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref } from 'vue'
import brandMark from '../assets/landing/loader/brand-mark.webp?no-inline'
import mascot from '../assets/landing/loader/watch.webp?no-inline'
import AppWordmark from '../features/landing/components/AppWordmark.vue'
import { i18n } from '../i18n'

const current = ref(0)
const statuses = computed(() => i18n.global.tm('shell.loader.status') as string[])
const message = computed(() => statuses.value[current.value])
const stickers = [
  { x: '9%', y: '23%', turn: '-16deg' },
  { x: '74%', y: '2%', turn: '10deg' },
  { x: '7%', y: '72%', turn: '-10deg' },
  { x: '88%', y: '54%', turn: '14deg' },
  { x: '81%', y: '83%', turn: '-9deg' },
  { x: '32%', y: '1%', turn: '12deg' },
]
let timer: number | undefined

onMounted(() => {
  timer = window.setInterval(() => {
    current.value = (current.value + 1) % statuses.value.length
  }, 2800)
})
onScopeDispose(() => window.clearInterval(timer))
</script>

<template>
  <div class="app-loader">
    <div class="loader-brand">
      <img :src="brandMark" width="64" height="72" alt="" />
      <AppWordmark tone="dark" />
    </div>
    <div class="loader-scene" aria-hidden="true">
      <div class="loader-cat">
        <img :src="mascot" width="260" height="198" alt="" />
        <i class="cat-eye"></i><i class="cat-eye cat-eye-right"></i>
      </div>
      <span v-for="(sticker, index) in stickers" :key="sticker.x" class="loader-sticker" :style="{
        left: sticker.x, top: sticker.y, '--turn': sticker.turn,
        '--sprite-x': `${index * 20}%`, animationDelay: `${index * -.38}s`,
      }"></span>
    </div>
    <div class="loader-tape" aria-hidden="true"><div></div></div>
    <p class="loader-status" role="status">{{ message }}</p>
  </div>
</template>

<style scoped>
.app-loader { position:fixed; inset:0; z-index:50; display:grid; justify-items:center; align-content:center; gap:clamp(.65rem,2svh,1.2rem); padding:1.25rem; overflow:auto; color:#fff; background:radial-gradient(ellipse at 50% 45%,#31234d,var(--ink-bg) 67%); isolation:isolate; }
.app-loader::before { content:''; position:absolute; inset:0; pointer-events:none; z-index:-1; opacity:.12; mix-blend-mode:soft-light; background:url('../assets/landing/textures/paper-grain.webp') repeat center / 192px; }
.loader-brand { display:flex; align-items:center; gap:.6rem; }
.loader-brand img { width:2.5rem; height:2.5rem; object-fit:contain; }
.loader-scene { position:relative; width:min(84vw,48svh,23rem); aspect-ratio:1.35; display:grid; place-items:center; }
.loader-cat { position:relative; width:72%; transform-origin:50% 92%; }
.loader-cat img { display:block; width:100%; height:auto; object-fit:contain; }
.cat-eye { position:absolute; top:43.6%; left:45.6%; width:8.6%; height:14%; border-radius:50%; background:#2b273c; border-bottom:2px solid #9582b0; opacity:0; }
.cat-eye-right { left:61.2%; width:9.1%; }
.loader-sticker { position:absolute; width:12%; aspect-ratio:1; transform:rotate(var(--turn)); background:url('../assets/landing/loader/stickers.webp') no-repeat; background-size:600% 100%; background-position:var(--sprite-x) center; }
.loader-tape { width:min(64vw,18rem); height:.8rem; background:#49365e; overflow:hidden; clip-path:polygon(0 0,100% 5%,98% 30%,100% 65%,98% 100%,0 94%,2% 58%,0 40%,2% 20%); }
.loader-tape div { width:100%; height:100%; transform:scaleX(.62); transform-origin:left; background:repeating-linear-gradient(135deg,#c8f6e9 0 6px,#a7e8d9 6px 12px); }
.loader-status { font:600 .85rem var(--font-mono); color:#f2e5ff; text-align:center; }
@media (prefers-reduced-motion:no-preference) {
  .loader-cat { animation:loader-breathe 3s ease-in-out infinite; }
  .cat-eye { animation:loader-blink 5s step-end infinite; }
  .loader-sticker { animation:loader-float 3.6s ease-in-out infinite alternate; }
  .loader-tape div { animation:loader-fill 8s cubic-bezier(.23,1,.32,1) both; }
}
@keyframes loader-breathe { 50% { transform:scale(1.025,1.035); } }
@keyframes loader-blink { 0%, 55%, 60%, 63%, 100% { opacity:0; } 57%, 61% { opacity:1; } }
@keyframes loader-float { to { transform:translateY(-14%) rotate(calc(var(--turn) + 7deg)); } }
@keyframes loader-fill { from { transform:scaleX(.08); } to { transform:scaleX(.94); } }
</style>
