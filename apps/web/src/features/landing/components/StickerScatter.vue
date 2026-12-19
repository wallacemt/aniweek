<script setup lang="ts">
import { artSize, sticker, stickerName } from '../media'
defineProps<{ pieces: { id: number; x: string; y: string; angle: number; size: number }[]; eager?: boolean }>()
</script>

<template>
  <div class="sticker-scatter" aria-hidden="true">
    <img v-for="piece in pieces" :key="piece.id" :src="sticker(piece.id)" v-bind="artSize(stickerName(piece.id))"
      :style="{ left: piece.x, top: piece.y, rotate: piece.angle + 'deg', '--piece-size': piece.size + 'px' }"
      alt="" :loading="eager ? 'eager' : 'lazy'" decoding="async" draggable="false" />
  </div>
</template>

<style scoped>
.sticker-scatter { position:absolute; inset:0; pointer-events:none; z-index:1; }
img { position:absolute; display:block; width:clamp(32px,5vw,var(--piece-size)); height:auto; }
</style>
