<!-- Adaptado de Magic UI (MIT) — dot-pattern / interactive-grid-pattern -->
<template><span class="dot-pattern" aria-hidden="true"></span></template>

<style scoped>
.dot-pattern {
  position:absolute; inset:0; z-index:-1; pointer-events:none;
  background:radial-gradient(circle at 1px 1px,currentColor 1px,transparent 1.35px) 0 0 / 14px 14px;
  opacity:.13;
}
</style>
