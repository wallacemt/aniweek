<script setup lang="ts">
const SECTIONS = ['privacy', 'collected', 'use', 'basis', 'sharing', 'rights', 'retention', 'terms', 'account', 'acceptableUse', 'availability', 'contact'] as const
const DATA_ITEMS = ['registration', 'usage', 'preferences', 'technical'] as const
const RIGHTS = ['confirm', 'access', 'correct', 'anonymize', 'portability', 'withdraw'] as const
const DATA_PURPOSES = ['authentication', 'sync', 'notifications', 'improvement', 'legal'] as const
const ACCEPTABLE_RULES = ['lawful', 'security', 'scraping', 'ownership'] as const
</script>

<template>
  <div class="min-h-screen bg-(--ink-bg) text-(--ink-text)">
    <header class="flex h-[76px] items-center justify-between border-b border-white/6 px-6 md:px-12">
      <div class="flex items-center gap-2.5">
        <img src="/android-chrome-192x192.png" class="h-7 w-7 object-contain" alt="" />
        <span class="font-display text-[17px] font-extrabold text-white">AnimeWeek</span>
      </div>
      <RouterLink :to="{ name: 'home' }" class="text-[13.5px] text-(--ink-text-muted) hover:text-(--ink-text)">
        ← {{ $t('legal.back') }}
      </RouterLink>
    </header>

    <div class="px-6 pt-4 pb-8 md:px-12">
      <h1 class="font-display mb-2.5 text-[32px] font-extrabold text-white md:text-[38px]">
        {{ $t('legal.title') }}
      </h1>
      <p class="max-w-xl text-[15px] leading-[1.7] text-(--ink-text-muted)">{{ $t('legal.intro') }}</p>
    </div>

    <div class="flex flex-col gap-10 px-6 pb-20 md:flex-row md:px-12">
      <nav class="flex shrink-0 flex-col gap-1 md:sticky md:top-6 md:w-56 md:self-start">
        <span class="mb-1.5 text-[11px] font-bold tracking-[0.06em] text-(--ink-text-faint)">{{ $t('legal.contents') }}</span>
        <a v-for="key in SECTIONS" :key="key" :href="`#${key}`"
          class="rounded-lg px-2.5 py-1.5 text-[13px] text-(--ink-text-muted) transition hover:bg-(--brand-primary)/10 hover:text-(--ink-text)">
          {{ $t(`legal.sections.${key}`) }}
        </a>
      </nav>

      <div class="flex max-w-2xl flex-col gap-9">
        <section id="privacy" class="flex flex-col gap-3.5">
          <h2 class="font-display flex items-center gap-2.5 text-[22px] font-extrabold text-white"><span class="h-1.5 w-1.5 rounded-full bg-(--brand-primary)" />1. {{ $t('legal.sections.privacy') }}</h2>
          <p class="text-[14.5px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.intro') }}</p>
        </section>

        <section id="collected" class="flex flex-col gap-3">
          <h3 class="text-[17px] font-bold text-(--ink-text)">1.1 {{ $t('legal.body.collectedTitle') }}</h3>
          <div v-for="key in DATA_ITEMS" :key="key" class="flex gap-3 rounded-xl border border-white/6 bg-white/3 p-3.5">
            <span class="shrink-0 text-base">{{ $t(`legal.data.${key}.icon`) }}</span>
            <div><div class="mb-0.5 text-[13.5px] font-bold text-(--ink-text)">{{ $t(`legal.data.${key}.title`) }}</div>
              <div class="text-[13px] leading-[1.6] text-(--ink-text-muted)">{{ $t(`legal.data.${key}.description`) }}</div></div>
          </div>
        </section>

        <section id="use" class="flex flex-col gap-3">
          <h3 class="text-[17px] font-bold text-(--ink-text)">1.2 {{ $t('legal.body.useTitle') }}</h3>
          <ul class="flex flex-col gap-2 pl-5 text-[14px] leading-[1.7] text-(--ink-text-muted)"><li v-for="key in DATA_PURPOSES" :key="key" class="list-disc">{{ $t(`legal.purposes.${key}`) }}</li></ul>
          <p class="text-[13.5px] leading-[1.7] text-(--ink-text-faint)">{{ $t('legal.body.noSale') }}</p>
        </section>

        <section id="basis" class="flex flex-col gap-3">
          <h3 class="text-[17px] font-bold text-(--ink-text)">1.3 {{ $t('legal.body.basisTitle') }}</h3>
          <p class="text-[14px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.basis') }}</p>
        </section>

        <section id="sharing" class="flex flex-col gap-3">
          <h3 class="text-[17px] font-bold text-(--ink-text)">1.4 {{ $t('legal.body.sharingTitle') }}</h3>
          <p class="text-[14px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.sharing') }}</p>
        </section>

        <section id="rights" class="flex flex-col gap-3">
          <h3 class="text-[17px] font-bold text-(--ink-text)">1.5 {{ $t('legal.body.rightsTitle') }}</h3>
          <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2"><div v-for="key in RIGHTS" :key="key" class="flex items-start gap-2 rounded-lg border p-3" style="background: color-mix(in srgb, var(--brand-primary) 6%, transparent); border-color: color-mix(in srgb, var(--brand-primary) 15%, transparent)"><span class="shrink-0 text-[13px] text-(--brand-primary)">✓</span><span class="text-[13px] leading-[1.6] text-(--ink-text)">{{ $t(`legal.rights.${key}`) }}</span></div></div>
          <p class="text-[13.5px] leading-[1.7] text-(--ink-text-faint)">{{ $t('legal.body.exerciseRights') }} <a href="mailto:privacidade@animeweek.app" class="text-(--brand-primary) hover:text-(--brand-secondary)">privacidade@animeweek.app</a>. {{ $t('legal.body.responseTime') }}</p>
        </section>

        <section id="retention" class="flex flex-col gap-3"><h3 class="text-[17px] font-bold text-(--ink-text)">1.6 {{ $t('legal.sections.retention') }}</h3><p class="text-[14px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.retention') }}</p></section>
        <div class="h-px bg-white/7" />
        <section id="terms" class="flex flex-col gap-3.5"><h2 class="font-display flex items-center gap-2.5 text-[22px] font-extrabold text-white"><span class="h-1.5 w-1.5 rounded-full bg-(--color-accent)" />2. {{ $t('legal.sections.terms') }}</h2><p class="text-[14.5px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.termsIntro') }}</p></section>
        <section id="account" class="flex flex-col gap-3"><h3 class="text-[17px] font-bold text-(--ink-text)">2.1 {{ $t('legal.sections.account') }}</h3><p class="text-[14px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.account') }}</p></section>
        <section id="acceptableUse" class="flex flex-col gap-3"><h3 class="text-[17px] font-bold text-(--ink-text)">2.2 {{ $t('legal.sections.acceptableUse') }}</h3><ul class="flex flex-col gap-2 pl-5 text-[14px] leading-[1.7] text-(--ink-text-muted)"><li v-for="key in ACCEPTABLE_RULES" :key="key" class="list-disc">{{ $t(`legal.rules.${key}`) }}</li></ul></section>
        <section id="availability" class="flex flex-col gap-3"><h3 class="text-[17px] font-bold text-(--ink-text)">2.3 {{ $t('legal.sections.availability') }}</h3><p class="text-[14px] leading-[1.8] text-(--ink-text-muted)">{{ $t('legal.body.availability') }}</p></section>
        <section id="contact" class="flex flex-col gap-2.5 rounded-2xl border border-white/7 bg-white/3 p-5.5"><h3 class="text-[16px] font-bold text-(--ink-text)">{{ $t('legal.sections.contact') }}</h3><p class="text-[13.5px] leading-[1.7] text-(--ink-text-muted)">{{ $t('legal.body.dpo') }} <a href="mailto:privacidade@animeweek.app" class="text-(--brand-primary) hover:text-(--brand-secondary)">privacidade@animeweek.app</a><br />{{ $t('legal.body.support') }} <a href="mailto:suporte@animeweek.app" class="text-(--brand-primary) hover:text-(--brand-secondary)">suporte@animeweek.app</a></p></section>
      </div>
    </div>
    <div class="border-t border-white/5 px-6 py-5 text-center text-[11.5px] text-(--ink-text-faint)">{{ $t('legal.footer') }}</div>
  </div>
</template>
