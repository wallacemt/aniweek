<script setup lang="ts">
import { useLocaleStore } from '../stores/locale'
import { localeLabels, locales, type Locale } from '../i18n'
import { useRoute, useRouter } from 'vue-router'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, Globe } from 'lucide-vue-next'

const locale = useLocaleStore()
const route = useRoute()
const router = useRouter()
const publicPaths: Record<string, Record<Locale, string>> = {
  home: { 'pt-BR':'/', en:'/en/', es:'/es/' }, privacy: { 'pt-BR':'/privacidade', en:'/en/privacy', es:'/es/privacidad' },
  login: { 'pt-BR':'/login', en:'/en/login', es:'/es/login' }, register: { 'pt-BR':'/register', en:'/en/register', es:'/es/registro' },
}
const open = ref(false)
const root = ref<HTMLElement | null>(null)
function away(e: MouseEvent) { if (!root.value?.contains(e.target as Node)) open.value = false }
onMounted(() => document.addEventListener('click', away))
onBeforeUnmount(() => document.removeEventListener('click', away))
defineProps<{ up?: boolean }>()
async function change(value: Locale) {
  open.value = false
  await locale.setLocale(value)
  const path = publicPaths[String(route.name)]?.[value]
  // force: os caminhos por idioma são aliases da mesma rota, e o vue-router
  // descartaria a navegação como duplicada, deixando a URL no idioma antigo.
  if (path) await router.push({ path, query: route.query, hash: route.hash, force: true })
}
</script>
<template>
  <div ref="root" class="relative inline-block text-left" @keydown.esc="open = false">
    <button
      type="button"
      class="inline-flex h-8 items-center gap-1.5 rounded-full border border-current/20 px-2.5 text-xs font-semibold uppercase tracking-wide opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary,#a78bfa)]"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-label="$t('common.language')"
      @click="open = !open"
    >
      <Globe class="size-3.5" aria-hidden="true" />
      {{ locale.current.slice(0, 2) }}
    </button>
    <ul
      v-if="open"
      role="listbox"
      :class="up ? 'bottom-full left-0 mb-1.5' : 'right-0 mt-1.5'"
      class="absolute z-50 min-w-32 overflow-hidden rounded-xl border border-white/10 bg-[#17131f] p-1 text-sm text-white shadow-xl"
    >
      <li v-for="item in locales" :key="item" role="option" :aria-selected="item === locale.current">
        <button type="button" class="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 hover:bg-white/10" @click="change(item)">
          {{ localeLabels[item] }}
          <Check v-if="item === locale.current" class="size-3.5" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </div>
</template>
