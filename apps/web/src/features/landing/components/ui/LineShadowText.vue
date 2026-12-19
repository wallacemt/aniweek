<!-- Adaptado de Magic UI (MIT) — line-shadow-text -->
<script setup lang="ts">
defineProps<{ text: string }>()
</script>
<template><span class="line-shadow" :data-text="text">{{ text }}</span></template>
<style scoped>
.line-shadow { position:relative; z-index:0; display:inline-block; white-space:nowrap; }
.line-shadow::after { content:attr(data-text); position:absolute; z-index:-1; inset:0; transform:translate(.032em,.036em); background:repeating-linear-gradient(45deg,transparent 0 .025em,currentColor .026em .037em,transparent .038em .06em); background-clip:text; -webkit-text-fill-color:transparent; opacity:.61; }
</style>
