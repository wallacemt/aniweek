import { onMounted, onScopeDispose, ref, type Ref } from 'vue'

export function useNearViewport(target: Ref<HTMLElement | undefined>, margin = '0px', once = false) {
  const visible = ref(false)
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    if (!target.value || !('IntersectionObserver' in window)) {
      visible.value = true
      return
    }
    observer = new IntersectionObserver(([entry]) => {
      visible.value = !!entry?.isIntersecting
      if (visible.value && once) observer?.disconnect()
    }, { rootMargin: margin })
    observer.observe(target.value)
  })
  onScopeDispose(() => observer?.disconnect())
  return visible
}
