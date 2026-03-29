import { getCachedComputedStyle } from "../../../utils/element-identification"

export { getCachedComputedStyle }

const fixedElementCache = new WeakMap<HTMLElement, boolean>()

export function isElementFixed(element: HTMLElement): boolean {
  const cached = fixedElementCache.get(element)
  if (cached !== undefined) return cached

  let current: HTMLElement | null = element
  const body = document.body
  const traversed: HTMLElement[] = []

  while (current !== null && current !== body) {
    const ancestorCached = fixedElementCache.get(current)
    if (ancestorCached !== undefined) {
      // Propagate ancestor result to all traversed elements
      for (let i = 0; i < traversed.length; i++) fixedElementCache.set(traversed[i], ancestorCached)
      return ancestorCached
    }

    traversed.push(current)
    const position = getCachedComputedStyle(current).position
    if (position.charCodeAt(0) === 102 /* 'f' */ || position.charCodeAt(0) === 115 /* 's' */) {
      if (position === "fixed" || position === "sticky") {
        for (let i = 0; i < traversed.length; i++) fixedElementCache.set(traversed[i], true)
        return true
      }
    }
    current = current.parentElement
  }

  for (let i = 0; i < traversed.length; i++) fixedElementCache.set(traversed[i], false)
  return false
}
