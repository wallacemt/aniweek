<script setup lang="ts">
import { CalendarDays } from 'lucide-vue-next'
import { formatDate } from '../lib/format'
defineProps<{ date?: string | null }>()
</script>

<template>
  <time v-if="date" :datetime="date" class="mb-1.5 flex flex-wrap items-center gap-1 text-[11px] leading-relaxed text-(--ink-text-muted)">
    <CalendarDays :size="12" aria-hidden="true" class="shrink-0" />
    <span>{{ $t('discover.releaseDate', { date: formatDate(date, { dateStyle: 'medium' }) }) }}</span>
  </time>
</template>
