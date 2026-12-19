<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/cool-mode
import { onScopeDispose } from 'vue'
import { useRouter } from 'vue-router'
import { artSize, sticker, stickerName } from '../../media'

const props = defineProps<{ sprites: number[] }>()
const router = useRouter()
let navigation: number | undefined
const effects = new Set<Animation>()

function burst(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (!(event.currentTarget instanceof HTMLElement) || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (!link) return
  event.preventDefault()
  if (navigation !== undefined) return
  // A navegação espera o primeiro instante da explosão para o efeito aparecer.
  navigation = window.setTimeout(() => { void router.push({ name: 'register' }) }, 280)
  const rect = event.currentTarget.getBoundingClientRect()
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI * 2) / 12
    const distance = 38 + Math.random() * 72
    const particle = document.createElement('img')
    const sprite = props.sprites[i % props.sprites.length]
    if (sprite === undefined) continue
    particle.src = sticker(sprite) ?? ''
    const { width, height } = artSize(stickerName(sprite))
    particle.width = width ?? 29
    particle.height = height ?? 29
    particle.alt = ''
    particle.setAttribute('aria-hidden', 'true')
    particle.style.cssText = `position:fixed;width:29px;height:auto;pointer-events:none;z-index:30;left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px`
    document.body.append(particle)
    const animation = particle.animate([
      { transform: 'translate(-50%,-50%) scale(.35)', opacity: 1 },
      { transform: `translate(${Math.cos(angle) * distance}px,${Math.sin(angle) * distance}px) rotate(${i * 30}deg) scale(1.2)`, opacity: 0 },
    ], { duration: 510, easing: 'ease-out' })
    effects.add(animation)
    function remove() {
      particle.remove()
      effects.delete(animation)
    }
    animation.onfinish = remove
    animation.oncancel = remove
  }
}

onScopeDispose(() => {
  clearTimeout(navigation)
  effects.forEach((effect) => effect.cancel())
})
</script>

<template><span class="cool-mode" @click.capture="burst"><slot /></span></template>

<style scoped>.cool-mode { display:inline-flex; max-width:100%; }</style>
