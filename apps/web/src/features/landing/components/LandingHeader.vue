<script setup lang="ts">
import { onMounted, onScopeDispose, ref, watch } from 'vue'
import { Menu, X } from 'lucide-vue-next'
import { landingCopy as copy } from '../copy'
import { artSize, sticker } from '../media'
import AppWordmark from './AppWordmark.vue'
import CtaButton from './CtaButton.vue'
import ScrollProgress from './ui/ScrollProgress.vue'
import LocaleSwitcher from '../../../components/LocaleSwitcher.vue'

const props = defineProps<{
  navigateAnchor: (event: MouseEvent) => void
  y: number
  progress: number
  descending: boolean
}>()
const menu = ref<HTMLDialogElement>()
const menuButton = ref<HTMLButtonElement>()
const closeButton = ref<HTMLButtonElement>()
const open = ref(false)
const active = ref(-1)
const moving = ref(false)
let observer: IntersectionObserver | undefined
let desktop: MediaQueryList | undefined
let stopWalking = 0
let restoreMenuFocus = true

watch(() => props.y, () => {
  moving.value = true
  clearTimeout(stopWalking)
  stopWalking = window.setTimeout(() => { moving.value = false }, 140)
})

function showMenu() {
  restoreMenuFocus = true
  menu.value?.showModal()
  open.value = true
  closeButton.value?.focus()
}
function hideMenu() {
  menu.value?.close()
}
function onClose() {
  open.value = false
  if (restoreMenuFocus && menuButton.value?.getClientRects().length) menuButton.value.focus({ preventScroll: true })
}
function go(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  restoreMenuFocus = false
  hideMenu()
  // O evento mantém currentTarget durante a chamada síncrona.
  props.navigateAnchor(event)
}
function trap(event: KeyboardEvent) {
  if (event.key !== 'Tab') return
  const controls = menu.value?.querySelectorAll<HTMLElement>('a[href], button')
  const first = controls?.[0]
  const last = controls?.[controls.length - 1]
  if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target?.focus()
  }
}
function syncDesktop() {
  if (desktop?.matches) hideMenu()
}

function observeSections() {
  observer?.disconnect()
  // Em pixels, a faixa acompanha a altura mesmo em monitores ultrawide.
  const upper = Math.floor(innerHeight * .19)
  const lower = Math.floor(innerHeight * .70)
  observer = new IntersectionObserver((changes) => {
    const entry = [...changes].reverse().find(({ isIntersecting }) => isIntersecting)
    if (entry) active.value = copy.nav.links.findIndex(({ id }) => id === entry.target.id)
    else if (changes.some(({ target }) => target.id === copy.nav.links[active.value]?.id)) active.value = -1
  }, { rootMargin: `-${upper}px 0px -${lower}px 0px` })
  for (const { id } of copy.nav.links) {
    const target = document.getElementById(id)
    if (target) observer.observe(target)
  }
}

onMounted(() => {
  desktop = matchMedia('(min-width: 56rem)')
  desktop.addEventListener('change', syncDesktop)
  observeSections()
  window.addEventListener('resize', observeSections)
})
onScopeDispose(() => {
  window.removeEventListener('resize', observeSections)
  observer?.disconnect()
  desktop?.removeEventListener('change', syncDesktop)
  clearTimeout(stopWalking)
})
</script>

<template>
  <ScrollProgress :progress="progress" :moving="moving" :reverse="!descending" />
  <header class="landing-header" :class="{ compact: y > 64, retreat: y > 135 && descending && !open }">
    <div class="header-inner landing-shell">
      <a href="#inicio" class="landing-brand" :aria-label="copy.home" @click="navigateAnchor">
        <img src="/favicon-32x32.png" alt="" width="32" height="32" /><AppWordmark size="compact" tone="dark" />
      </a>
      <nav class="desktop-nav" :aria-label="copy.nav.label">
        <span class="nav-marker" :class="{ selected: active >= 0 }" :style="{ transform: 'translateX(' + Math.max(0, active) * 100 + '%)' }" aria-hidden="true"></span>
        <a v-for="link in copy.nav.links" :key="link.id" :href="'#' + link.id"
          :aria-current="copy.nav.links[active]?.id === link.id ? 'location' : undefined" @click="navigateAnchor">{{ link.label }}</a>
      </nav>
      <div class="header-actions">
        <LocaleSwitcher />
        <CtaButton :to="{ name: 'login' }" variant="ghost" size="sm">{{ copy.auth.signIn }}</CtaButton>
        <CtaButton :to="{ name: 'register' }" size="sm">{{ copy.auth.start }}</CtaButton>
      </div>
      <button ref="menuButton" class="menu-toggle" type="button" :aria-label="copy.nav.open" :aria-expanded="open" aria-controls="landing-menu" @click="showMenu">
        <Menu aria-hidden="true" />
      </button>
    </div>
  </header>
  <dialog id="landing-menu" ref="menu" class="menu-sheet" aria-labelledby="landing-menu-title" data-lenis-prevent @close="onClose" @keydown="trap">
    <div class="sheet-inner">
      <div class="sheet-head">
        <div id="landing-menu-title" class="landing-brand">
          <span class="sr-only">{{ copy.nav.title }}</span>
          <img src="/favicon-32x32.png" alt="" width="32" height="32" />
          <AppWordmark tone="dark" />
        </div>
        <button ref="closeButton" class="menu-toggle" type="button" :aria-label="copy.nav.close" autofocus @click="hideMenu"><X aria-hidden="true" /></button>
      </div>
      <nav class="lp-display" :aria-label="copy.nav.label">
        <a v-for="link in copy.nav.links" :key="link.id" :href="'#' + link.id" @click="go">{{ link.label }}</a>
      </nav>
      <LocaleSwitcher />
      <img class="sheet-sticker" :src="sticker(15)" v-bind="artSize('stickers/sticker-15')" loading="lazy" alt="" />
      <CtaButton :to="{ name: 'register' }" @click="hideMenu">{{ copy.auth.start }}</CtaButton>
    </div>
  </dialog>
</template>

<style scoped>
.landing-header { position:fixed; inset:0 0 auto; z-index:55; pointer-events:none; transition:transform .32s ease,opacity .28s ease; }
.landing-header.retreat:not(:focus-within) { transform:translateY(-115%); opacity:0; }
.landing-header.retreat:not(:focus-within) .header-inner { pointer-events:none; }
.header-inner { pointer-events:auto; min-height:5.5rem; display:flex; align-items:center; justify-content:space-between; gap:.6rem; border:1px solid transparent; }
.compact { transform:translateY(.85rem); }
.compact .header-inner { max-width:61rem; min-height:3.55rem; border-color:#f0dcff30; border-radius:4rem; background:#180f29e8; backdrop-filter:blur(16px); box-shadow:0 .5rem 2rem #09051277; }
.landing-brand { transform-origin:left; transition:transform .28s; }
.compact .landing-brand { transform:scale(.73); }
.header-actions { gap:.4rem; }
.header-actions :deep(.cta-button) { white-space:nowrap; }
.header-actions :deep(.cta-button[data-variant='ghost'] .cta-icon) { display:none; }
.compact .header-actions { gap:.25rem; }
.compact .header-inner { padding-inline:1.5rem 1rem; }
.compact .desktop-nav a { padding-inline:.45rem; }
.compact .header-actions :deep(.cta-button) { min-block-size:2.2rem; padding:.3rem .8rem; font-size:.88rem; --lift:2px; }
.compact .header-actions :deep(.cta-icon) { width:.95em; height:.95em; }
.desktop-nav,.header-actions { display:flex; align-items:center; gap:.65rem; font-weight:700; font-size:.88rem; }
.desktop-nav { position:relative; display:grid; grid-template-columns:repeat(3,1fr); gap:0; isolation:isolate; }
.desktop-nav a { padding:.58rem; text-align:center; white-space:nowrap; }
.nav-marker { position:absolute; z-index:-1; inset:0 auto 0 0; width:calc(100% / 3); border-radius:2rem; background:color-mix(in srgb,var(--landing-accent) 24%,#221736); opacity:0; transition:transform .26s ease,opacity .22s; }
.nav-marker.selected { opacity:1; }
.desktop-nav a,.sheet-inner nav a { transition:color 150ms ease-out; }
.desktop-nav a:is(:hover,:focus-visible),.sheet-inner nav a:is(:hover,:focus-visible) { color:var(--landing-accent); }
.menu-toggle { display:none; place-items:center; width:2.8rem; height:2.8rem; border:1px solid #fff5; border-radius:50%; color:white; background:#180f29; cursor:pointer; }
.menu-toggle:is(:hover,:focus-visible) { background:#271b3d; box-shadow:0 2px 8px #0005; }
.menu-sheet { position:fixed; inset:0; width:100%; max-width:none; height:100dvh; max-height:none; margin:0; border:0; padding:0; background:radial-gradient(ellipse at bottom right,#382451,#110b1f 70%); color:#fff9ff; overflow:auto; }
.menu-sheet::backdrop { background:#110b1f; }
:global(html:has(.menu-sheet[open])) { overflow:hidden; }
.sheet-inner { display:flex; flex-direction:column; justify-content:space-between; min-height:100%; gap:1rem; padding:max(1.5rem,env(safe-area-inset-top)) var(--landing-gutter) max(1.5rem,env(safe-area-inset-bottom)); }
.sheet-head { display:flex; justify-content:space-between; align-items:center; }
.sheet-inner nav { display:grid; gap:.55rem; font-size:clamp(2.5rem,9vw,5rem); }
.sheet-inner nav a { width:fit-content; }
.sheet-sticker { width:5rem; height:auto; margin-left:auto; rotate:10deg; }
@media (max-width:55.99rem) {
  .desktop-nav,.header-actions { display:none; }
  .menu-toggle { display:grid; }
  .header-inner { min-height:4.8rem; }
}
</style>
