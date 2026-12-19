<script setup lang="ts">
import { ArrowUpRight, Sparkles } from 'lucide-vue-next'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

const props = withDefaults(defineProps<{
  to?: RouteLocationRaw
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}>(), { variant: 'primary', size: 'md' })
</script>

<template>
  <component :is="props.to ? RouterLink : 'button'"
    v-bind="props.to ? { to: props.to } : { type: 'button' }"
    class="cta-button" :data-variant="variant" :data-size="size">
    <Sparkles class="cta-icon" aria-hidden="true" />
    <span><slot /></span>
    <slot name="arrow"><ArrowUpRight class="cta-icon" aria-hidden="true" /></slot>
  </component>
</template>

<style scoped>
.cta-button {
  --mint: color-mix(in srgb, var(--color-success) 26%, var(--ink-text));
  --face-top: var(--ink-text);
  --face-bottom: var(--mint);
  --edge: color-mix(in srgb, var(--mint) 70%, var(--ink-text));
  --layer: color-mix(in srgb, var(--mint) 42%, var(--ink-bg));
  --inset: color-mix(in srgb, var(--ink-text) 70%, transparent);
  --glaze: transparent;
  --lift: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .5em;
  max-inline-size: 100%;
  min-block-size: 2.85rem;
  padding: .5rem 1rem;
  border: 1px solid var(--edge);
  border-radius: 999px;
  background: linear-gradient(var(--face-top), var(--face-bottom));
  color: var(--ink-bg);
  box-shadow: inset 0 0 0 1px var(--inset), inset 0 0 0 100px var(--glaze),
    0 var(--lift) 0 var(--layer), 0 6px 14px #0005;
  font: 600 1.06rem / 1.15 var(--font-brand);
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 150ms ease-out, box-shadow 150ms ease-out;
}
.cta-button[data-variant="secondary"],
.cta-button[data-variant="ghost"] {
  --face-top: color-mix(in srgb, var(--ink-text) 13%, var(--ink-bg));
  --face-bottom: color-mix(in srgb, var(--brand-secondary) 16%, var(--ink-bg));
  --edge: color-mix(in srgb, var(--ink-text) 36%, transparent);
  --layer: color-mix(in srgb, var(--brand-secondary) 27%, var(--ink-bg));
  --inset: color-mix(in srgb, var(--ink-text) 12%, transparent);
  color: var(--ink-text);
}
.cta-button[data-variant="ghost"] {
  --face-top: transparent;
  --face-bottom: transparent;
  --edge: transparent;
  --inset: transparent;
  --layer: transparent;
  box-shadow: none;
}
.cta-button[data-variant="ghost"]:is(:hover, :focus-visible) {
  background-color: color-mix(in srgb, var(--ink-text) 10%, transparent);
}
.cta-button[data-size="sm"] { --lift: 3px; min-block-size: 2.5rem; padding-inline: .85rem; font-size: .96rem; }
.cta-button[data-size="lg"] { min-block-size: 3.7rem; padding-inline: 1.15rem; font-size: clamp(1.2rem, 2.4vw, 1.52rem); }
.cta-icon, .cta-button :slotted(svg) { width: 1.05em; height: 1.05em; flex: none; }
.cta-button:is(:hover, :focus-visible) { --glaze: color-mix(in srgb, var(--ink-text) 9%, transparent); }
.cta-button:focus-visible { outline: 2px solid var(--landing-accent); outline-offset: 4px; }
.cta-button:active {
  transform: translateY(calc(var(--lift) - 1px)) scale(.98);
  box-shadow: inset 0 0 0 1px var(--inset), inset 0 0 0 100px var(--glaze),
    0 1px 0 var(--layer), 0 2px 6px #0005;
}
.cta-button[data-variant="ghost"]:active { transform: scale(.98); box-shadow: none; }
</style>
