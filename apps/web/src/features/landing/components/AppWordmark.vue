<script setup lang="ts">
import { landingCopy } from '../copy'

withDefaults(defineProps<{
  size?: 'compact' | 'regular' | 'display'
  tone?: 'light' | 'dark'
}>(), { size: 'regular', tone: 'dark' })
</script>

<template>
  <span class="wordmark" :data-size="size" :data-tone="tone" role="img" :aria-label="landingCopy.brand">
    <span class="wordmark-art" aria-hidden="true">
      <span class="wordmark-anime">
        <span class="wordmark-stroke">Anime</span>
        <span class="wordmark-ink">Anime</span>
      </span>
      <span class="wordmark-week">
        <span class="wordmark-stroke"><span>W</span>eek</span>
        <span class="wordmark-ink"><span>W</span>eek</span>
      </span>
      <svg class="wordmark-sparkle" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 0c.9 6.4 3.6 9.1 10 10-6.4.9-9.1 3.6-10 10C9.1 13.6 6.4 10.9 0 10 6.4 9.1 9.1 6.4 10 0Z" />
      </svg>
    </span>
  </span>
</template>

<style scoped>
.wordmark {
  --sticker-edge: var(--ink-text);
  --sticker-mint: color-mix(in srgb, var(--color-success) 43%, var(--brand-accent));
  --sticker-lilac: color-mix(in srgb, var(--brand-secondary) 44%, var(--sticker-edge));
  --sticker-blue: color-mix(in srgb, var(--brand-accent) 50%, var(--sticker-edge));
  --sticker-action: color-mix(in srgb, var(--sticker-mint) 49%, var(--sticker-edge));
  --sticker-shadow: var(--brand-primary-hover);
  display: inline-block;
  vertical-align: middle;
  padding: .1em .23em .17em .08em;
  font: 680 clamp(1.65rem, 3.4vw, 2.2rem) / .98 var(--font-brand);
  font-variation-settings: "wdth" 96;
  letter-spacing: -.035em;
  white-space: nowrap;
}

.wordmark[data-size="compact"] { font-size: clamp(1.42rem, 2.5vw, 1.86rem); }
.wordmark[data-size="display"] {
  display: block;
  padding: 0;
  font-size: clamp(5rem, 22vw, 20rem);
  line-height: .8;
  font-variation-settings: "wdth" 75;
  letter-spacing: -.055em;
  block-size: .65em;
  mask-image: linear-gradient(to bottom, #000 25%, transparent 95%);
}
.wordmark[data-size="display"] .wordmark-art {
  transform: none;
  filter: none;
  opacity: .57;
}
.wordmark[data-size="display"] .wordmark-art::before,
.wordmark[data-size="display"] :is(.wordmark-sparkle, .wordmark-stroke) {
  display: none;
}
.wordmark[data-size="display"] .wordmark-week span span {
  font-size: inherit;
  vertical-align: baseline;
}
.wordmark[data-tone="light"] {
  --sticker-lilac: color-mix(in srgb, var(--brand-secondary) 71%, var(--ink-bg));
  --sticker-blue: color-mix(in srgb, var(--brand-accent) 41%, var(--ink-bg));
  --sticker-action: color-mix(in srgb, var(--sticker-mint) 39%, var(--ink-bg));
  --sticker-shadow: var(--brand-secondary);
}

.wordmark-art {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  isolation: isolate;
  transform: rotate(-2deg);
  filter: drop-shadow(.017em .032em 0 var(--sticker-shadow))
    drop-shadow(.025em .045em .035em color-mix(in srgb, var(--ink-bg) 68%, transparent));
}

.wordmark-art::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: auto 2% .015em 52%;
  height: .15em;
  transform: rotate(3deg);
  background: repeating-linear-gradient(125deg, var(--sticker-blue) 0 .17em, var(--sticker-lilac) .17em .34em);
  clip-path: polygon(0 0, 100% 8%, 97% 38%, 100% 62%, 97% 100%, 1% 92%, 4% 54%);
}

.wordmark-anime, .wordmark-week { display: inline-grid; }
.wordmark-anime { --ink-start: var(--sticker-lilac); --ink-end: var(--sticker-blue); }
.wordmark-week { --ink-start: var(--sticker-action); --ink-end: var(--sticker-action); }
.wordmark-week span span { font-size: 1.13em; vertical-align: -.045em; }

.wordmark-stroke, .wordmark-ink { grid-area: 1 / 1; }
.wordmark-stroke {
  color: var(--sticker-edge);
  paint-order: stroke fill;
  -webkit-text-stroke: .075em var(--sticker-edge);
}

.wordmark-ink { color: var(--ink-start); }
@supports (background-clip: text) {
  .wordmark-ink {
    background: linear-gradient(110deg, var(--ink-start), var(--ink-end));
    background-clip: text;
    color: transparent;
  }
}
@media (forced-colors: active) {
  .wordmark-stroke { visibility: hidden; }
  .wordmark-ink { color: CanvasText; }
}

.wordmark-sparkle {
  position: absolute;
  inset: -.04em -.24em auto auto;
  width: .3em;
  height: .3em;
  color: var(--sticker-action);
  stroke: var(--sticker-edge);
  stroke-width: 1.1;
}
</style>
