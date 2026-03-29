import { createSignal, onMount, onCleanup } from "solid-js"
import type { ScrollResizeState } from "../types"

export function useScrollResize(): ScrollResizeState {
  const [scrollY, setScrollY] = createSignal(0)
  const [isScrolling, setIsScrolling] = createSignal(false)
  const [windowSize, setWindowSize] = createSignal({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  })

  onMount(() => {
    setScrollY(window.scrollY)

    let scrollTimeoutRef: ReturnType<typeof setTimeout> | undefined
    let resizeRafId: number | undefined

    const handleScroll = () => {
      setScrollY(window.scrollY)
      setIsScrolling(true)

      if (scrollTimeoutRef) clearTimeout(scrollTimeoutRef)
      scrollTimeoutRef = setTimeout(() => setIsScrolling(false), 150)
    }

    const handleResize = () => {
      if (resizeRafId !== undefined) return
      resizeRafId = requestAnimationFrame(() => {
        setWindowSize({ width: window.innerWidth, height: window.innerHeight })
        resizeRafId = undefined
      })
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleResize, { passive: true })
    onCleanup(() => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleResize)
      if (scrollTimeoutRef) clearTimeout(scrollTimeoutRef)
      if (resizeRafId !== undefined) cancelAnimationFrame(resizeRafId)
    })
  })

  return { scrollY, isScrolling, windowSize }
}
