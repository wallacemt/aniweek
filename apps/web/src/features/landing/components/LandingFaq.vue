<script setup lang="ts">
import { landingCopy } from '../copy'
import { ChevronDown } from 'lucide-vue-next'
import { artSize, landingArt } from '../media'

const { questions, title } = landingCopy.faq
</script>

<template>
  <section id="faq" tabindex="-1" class="landing-section" aria-labelledby="faq-title">
    <div class="landing-shell faq-layout">
      <header class="landing-section-head">
        <h2 class="lp-display" id="faq-title">{{ title }}</h2>
        <img class="faq-cat" :src="landingArt('mascot/sleep')" v-bind="artSize('mascot/sleep')" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      </header>
      <div class="faq-questions">
        <details
          v-for="(item, index) in questions"
          :key="item.question"
          name="landing-faq"
          :open="index === 0"
        >
          <summary>{{ item.question }}<ChevronDown :size="19" aria-hidden="true" /></summary>
          <p>{{ item.answer }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
#faq { position:relative; isolation:isolate; }
#faq::before { content:''; position:absolute; inset:0 auto auto 0; width:min(34vw,27rem); height:min(34vw,27rem); z-index:-1; background:url('../../../assets/landing/textures/halftone.webp') repeat; mask-image:radial-gradient(ellipse at top left,#000,transparent 72%); opacity:.6; }
.faq-cat { width:min(78%,17rem); height:auto; margin-top:.8rem; transform:rotate(-9deg); }
.faq-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
  gap: clamp(1rem, 5vw, 5rem);
  align-items: start;
}
.faq-questions {
  border-top: 1px solid var(--ink-border);
}
details {
  border-bottom: 1px solid var(--ink-border);
}
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.05rem clamp(1.25rem, 2.5vw, 2rem);
  list-style: none;
  cursor: pointer;
  font-weight: 700;
}
summary:is(:hover,:focus-visible) { background:color-mix(in srgb,var(--ink-text) 7%,transparent); }
summary::-webkit-details-marker {
  display: none;
}
summary svg {
  flex: none;
  color: var(--landing-accent);
}
details[open] summary svg {
  transform: rotate(180deg);
}
details p {
  padding: 0 clamp(1.25rem, 2.5vw, 2rem) 1.1rem;
  color: var(--landing-muted);
}
@media (max-width: 49rem) {
  .faq-layout {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .faq-cat { width:7rem; margin:.2rem 0 -.1rem auto;
  }
}
</style>
