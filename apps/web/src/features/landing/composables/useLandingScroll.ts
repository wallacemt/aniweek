import { onMounted, onScopeDispose, ref, type Ref } from 'vue'

export function useLandingScroll(root: Ref<HTMLElement | null>) {
  const progress = ref(0)
  const y = ref(0)
  const descending = ref(false)
  let frame = 0
  let observer: ResizeObserver | undefined
  let directionOrigin = 0

  function update() {
    frame = 0
    const next = Math.max(0, window.scrollY)
    const extent = document.documentElement.scrollHeight - innerHeight
    progress.value = extent > 0 ? Math.min(1, next / extent) : 0
    y.value = next
    // Um limiar evita piscar a pílula por oscilações de poucos pixels.
    if (next < 88 || Math.abs(next - directionOrigin) >= 10) {
      descending.value = next >= 88 && next > directionOrigin
      directionOrigin = next
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  onMounted(() => {
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    observer = new ResizeObserver(schedule)
    if (root.value) observer.observe(root.value)
  })
  onScopeDispose(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  })
  return { progress, y, descending }
}
