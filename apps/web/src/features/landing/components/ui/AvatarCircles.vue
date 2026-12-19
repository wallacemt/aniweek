<script setup lang="ts">
// Adaptado de Magic UI (MIT) — https://magicui.design/docs/components/avatar-circles
defineProps<{ avatars: (string | undefined)[] }>()
</script>

<template>
  <div class="avatars" aria-hidden="true">
    <img v-for="avatar in avatars" :key="avatar" :src="avatar" width="72" height="72" alt="" loading="lazy" decoding="async" />
  </div>
</template>

<style scoped>
.avatars { display:flex; padding-inline-start:.22rem; }
img { width:36px; height:36px; border:2px solid #211732; border-radius:50%; margin-inline-start:-.22rem; background:#423266; }
</style>
