<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/text-reveal
defineProps<{ text: string }>()
</script>

<template>
  <h2 class="text-reveal" data-word-reveal>
    <span class="sr-only">{{ text }}</span>
    <span v-for="(word, i) in text.split(' ')" :key="i" class="reveal-word" aria-hidden="true">{{ word }}{{ ' ' }}</span>
  </h2>
</template>
