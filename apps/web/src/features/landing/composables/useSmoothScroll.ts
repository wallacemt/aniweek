import { onMounted, onScopeDispose, type Ref } from 'vue'
import type Lenis from 'lenis'
import { desktopPointerQuery, motionQuery } from './useLandingMedia'

function loadScrollModules() {
  return Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')])
}

let scrollModules: ReturnType<typeof loadScrollModules> | undefined
let pluginRegistered = false

export function useSmoothScroll(root: Ref<HTMLElement | null>) {
  let lenis: Lenis | undefined
  let dispose: (() => void) | undefined
  let removeListeners: (() => void) | undefined
  let requestId = 0
  let topFrame = 0
  let topOperation = 0

  function stop() {
    requestId++
    dispose?.()
    dispose = undefined
    lenis = undefined
  }

  onMounted(() => {
    const motion = matchMedia(motionQuery)
    const desktop = matchMedia(desktopPointerQuery)
    async function sync() {
      stop()
      if (!motion.matches || !root.value) return
      const request = requestId
      try {
        scrollModules ??= loadScrollModules()
        const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await scrollModules
        const element = root.value
        if (request !== requestId || !element) return

        if (pluginRegistered) ScrollTrigger.enable()
        else {
          gsap.registerPlugin(ScrollTrigger)
          pluginRegistered = true
        }

        const instance = desktop.matches ? new Lenis({ autoRaf: false, syncTouch: false }) : undefined
        lenis = instance
        const unsubscribe = instance?.on('scroll', ScrollTrigger.update)
        const tick = (time: number) => instance?.raf(time * 1000)
        if (instance) gsap.ticker.add(tick)
        const context = gsap.context(() => {}, element)

        dispose = () => {
          context.revert()
          unsubscribe?.()
          if (instance) gsap.ticker.remove(tick)
          instance?.destroy()
          // A landing é a única dona do plugin e de seus listeners.
          ScrollTrigger.disable()
        }

        context.add(() => {
          const timeline = element.querySelector('[data-timeline]')
          if (timeline) gsap.fromTo(timeline, { '--trail': 0 }, {
            '--trail': 1, ease: 'none',
            scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 57%', scrub: true },
          })
          const manifesto = element.querySelector('[data-word-reveal]')
          if (manifesto) gsap.fromTo(manifesto.querySelectorAll('.reveal-word'), { opacity: .78 }, {
            opacity: 1, stagger: .12, ease: 'none',
            scrollTrigger: { trigger: manifesto, start: 'top 86%', end: 'bottom 63%', scrub: true },
          })
          element.querySelectorAll('[data-step-art]').forEach((art) => {
            gsap.fromTo(art, { x: 18, y: 28, rotation: -8 }, {
              x: 0, y: 0, rotation: 0, ease: 'none',
              scrollTrigger: { trigger: art.parentElement, start: 'top 90%', end: 'center 72%', scrub: true },
            })
          })
        })
        ScrollTrigger.refresh()
      } catch {
        scrollModules = undefined
        stop()
      }
    }

    let started = false
    function syncIfStarted() {
      if (started) void sync()
    }
    function startOnScroll() {
      started = true
      void sync()
    }
    // A entrada estática do hero não precisa carregar as duas libs de scroll.
    window.addEventListener('scroll', startOnScroll, { once: true, passive: true })
    motion.addEventListener('change', syncIfStarted)
    desktop.addEventListener('change', syncIfStarted)
    removeListeners = () => {
      window.removeEventListener('scroll', startOnScroll)
      motion.removeEventListener('change', syncIfStarted)
      desktop.removeEventListener('change', syncIfStarted)
    }
    getAnchor(location.hash)?.scrollIntoView()
    if (window.scrollY > 0) {
      window.removeEventListener('scroll', startOnScroll)
      startOnScroll()
    }
  })

  function getAnchor(hash: string) {
    const target = document.getElementById(hash.slice(1))
    return target && root.value?.contains(target) ? target : null
  }

  function navigateAnchor(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.currentTarget
    if (!(link instanceof HTMLAnchorElement)) return
    const target = getAnchor(link.hash)
    if (!target) return

    topOperation++
    cancelAnimationFrame(topFrame)
    event.preventDefault()
    if (location.hash !== link.hash) history.pushState(history.state, '', link.hash)
    target.focus({ preventScroll: true })
    if (!lenis) {
      target.scrollIntoView()
      return
    }
    const headerHeight = root.value?.querySelector('.landing-header')?.getBoundingClientRect().height ?? 0
    lenis.scrollTo(window.scrollY + target.getBoundingClientRect().top - headerHeight - 12)
  }

  function scrollToTop() {
    const operation = ++topOperation
    cancelAnimationFrame(topFrame)
    const heading = root.value?.querySelector<HTMLElement>('h1')
    function focus() {
      if (operation === topOperation) heading?.focus({ preventScroll: true })
    }
    if (window.scrollY <= 1) {
      focus()
      return
    }
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4, onComplete: focus })
      return
    }
    const behavior = matchMedia(motionQuery).matches ? 'smooth' : 'auto'
    window.scrollTo({ top: 0, behavior })
    const deadline = performance.now() + 2500
    function waitForTop() {
      if (window.scrollY <= 1) focus()
      else if (performance.now() < deadline) topFrame = requestAnimationFrame(waitForTop)
    }
    waitForTop()
  }

  onScopeDispose(() => {
    topOperation++
    cancelAnimationFrame(topFrame)
    removeListeners?.()
    stop()
  })

  return { navigateAnchor, scrollToTop }
}
