<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppShell from '../../../components/AppShell.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const tutorialIds = ['calendar', 'progress', 'seasons', 'museum', 'social'] as const
const faqIds = ['releaseDate', 'sharedEdit', 'backlog', 'airing', 'duplicates', 'museumRemoval', 'welcomeAgain', 'iconButtons'] as const
const tutorials = computed(() => tutorialIds.map(id => ({ id, title: t(`help.tutorials.${id}.title`), steps: [1, 2, 3].map(step => t(`help.tutorials.${id}.step${step}`)) })))
const faqs = computed(() => faqIds.map(id => ({ question: t(`help.faqs.${id}.question`), answer: t(`help.faqs.${id}.answer`) })))
</script>

<template>
  <AppShell :title="$t('help.title')" :subtitle="$t('help.subtitle')">
    <main class="mx-auto min-h-full max-w-4xl select-text px-4 py-6 sm:px-8 sm:py-10">
      <div class="glass glass-strong rounded-2xl p-5 sm:p-8">
        <h1 class="font-display text-2xl font-bold text-(--ink-text) sm:text-3xl">{{ $t('help.heading') }}</h1>
        <p class="mt-3 max-w-prose text-sm leading-7 text-(--ink-text-muted)">{{ $t('help.intro') }}</p>
        <nav :aria-label="$t('help.tutorialNav')" class="mt-5 flex flex-wrap gap-2 text-sm">
          <a v-for="item in tutorials" :key="item.id" :href="`#${item.id}`" class="glass rounded-full px-3.5 py-1.5 text-(--ink-text) hover:border-white/30">{{ item.title }}</a>
          <a href="#duvidas" class="glass rounded-full px-3.5 py-1.5 text-(--ink-text) hover:border-white/30">{{ $t('help.faq') }}</a>
        </nav>
      </div>

      <section v-for="item in tutorials" :id="item.id" :key="item.id" class="glass mt-5 scroll-mt-6 rounded-2xl p-5 sm:p-8">
        <h2 class="font-display text-lg font-bold text-(--ink-text)">{{ item.title }}</h2>
        <ol class="mt-3 max-w-prose list-decimal space-y-3 pl-5 text-sm leading-7 text-(--ink-text-muted)">
          <li v-for="step in item.steps" :key="step">{{ step }}</li>
        </ol>
      </section>

      <section id="duvidas" class="glass mt-5 scroll-mt-6 rounded-2xl p-5 sm:p-8">
        <h2 class="mb-4 font-display text-xl font-bold text-(--ink-text)">{{ $t('help.faq') }}</h2>
        <details v-for="faq in faqs" :key="faq.question" class="border-b border-white/10 py-4 last:border-b-0">
          <summary class="cursor-pointer text-sm font-semibold leading-6 text-(--ink-text)">{{ faq.question }}</summary>
          <p class="mt-3 max-w-prose text-sm leading-7 text-(--ink-text-muted)">{{ faq.answer }}</p>
        </details>
      </section>

      <RouterLink :to="{ name: 'home' }" class="mt-6 inline-block rounded-lg bg-(--brand-secondary) px-4 py-2.5 text-sm font-semibold text-white">{{ $t('help.home') }}</RouterLink>
    </main>
  </AppShell>
</template>
