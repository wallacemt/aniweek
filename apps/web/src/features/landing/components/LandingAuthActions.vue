<script setup lang="ts">
import { computed } from 'vue'
import { useThemeStore } from '../../../stores/theme'
import { env } from '../../../lib/env'
import IconGithub from '../../auth/components/icons/IconGithub.vue'
import IconGoogle from '../../auth/components/icons/IconGoogle.vue'
import { landingCopy } from '../copy'
import CoolMode from './ui/CoolMode.vue'
import CtaButton from './CtaButton.vue'

defineProps<{ finale?: boolean }>()
const copy = landingCopy.auth
const theme = useThemeStore()
const sprites = computed(() => ({
  WINTER: [17, 2, 1], SPRING: [15, 2, 1], SUMMER: [18, 22, 2], FALL: [14, 2, 1],
})[theme.season])

function providerUrl(provider: 'google' | 'github') {
  return `${env.VITE_API_URL}/auth/oauth/${provider}`
}
</script>

<template>
  <div class="landing-auth" :class="{ 'landing-auth--finale': finale }">
    <CoolMode v-if="finale" :sprites="sprites">
      <CtaButton :to="{ name: 'register' }" size="lg">{{ copy.primary }}</CtaButton>
    </CoolMode>
    <div v-else class="landing-actions">
      <CtaButton :to="{ name: 'register' }">{{ copy.start }}</CtaButton>
      <CtaButton :to="{ name: 'login' }" variant="secondary">{{ copy.signIn }}</CtaButton>
    </div>
    <div class="landing-providers" role="group" :aria-label="copy.providers">
      <RouterLink v-if="finale" :to="{ name: 'login' }">{{ copy.signIn }}</RouterLink>
      <span v-else>{{ copy.providers }}</span>
      <a :href="providerUrl('google')"><IconGoogle aria-hidden="true" />{{ copy.google }}</a>
      <a :href="providerUrl('github')"><IconGithub aria-hidden="true" />{{ copy.github }}</a>
    </div>
  </div>
</template>

<style scoped>
.landing-auth { display:grid; justify-items:start; gap:.65rem; }
.landing-providers { display:flex; align-items:center; flex-wrap:wrap; gap:.3rem .7rem; color:#efe5fc; font-size:.81rem; }
.landing-providers a { display:inline-flex; align-items:center; gap:.28rem; text-decoration:underline; text-underline-offset:.26em; padding-block:.35rem; }
.landing-providers a { transition:color 150ms ease-out; }
.landing-providers a:is(:hover,:focus-visible) { color:var(--landing-accent); }
.landing-providers a:active { transform:scale(.98); }
.landing-providers svg { width:1rem; height:1rem; }
.landing-auth--finale .landing-providers { font-size:.78rem; gap:0 1rem; }
</style>
