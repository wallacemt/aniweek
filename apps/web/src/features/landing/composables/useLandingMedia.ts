import { onMounted, onScopeDispose, ref } from 'vue'

export function useLandingMedia(query: string) {
  const matches = ref(false)
  let media: MediaQueryList | undefined
  function update() {
    matches.value = media?.matches ?? false
  }
  onMounted(() => {
    media = matchMedia(query)
    update()
    media.addEventListener('change', update)
  })
  onScopeDispose(() => media?.removeEventListener('change', update))
  return matches
}

export const motionQuery = '(prefers-reduced-motion: no-preference)'
export const desktopPointerQuery = '(min-width: 48rem) and (hover: hover) and (pointer: fine)'
