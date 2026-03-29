/** Narrow EventTarget → HTMLElement. For SVG/MathML elements, walks up to the nearest HTMLElement ancestor. */
export function asHTMLElement(target: EventTarget | null): HTMLElement | null {
  if (target instanceof HTMLElement) return target
  if (target instanceof Element) {
    let el: Element | null = target
    while (el) {
      if (el instanceof HTMLElement) return el
      el = el.parentElement
    }
  }
  return null
}

/** HTMLElement at a viewport coordinate, or null. Skips agentation toolbar/settings elements to find the page element beneath. */
export function elementAtPoint(x: number, y: number): HTMLElement | null {
  const el = document.elementFromPoint(x, y)
  if (!el) return null
  if (el instanceof HTMLElement) return el
  if (el instanceof Element) {
    let parent: Element | null = el
    while (parent) {
      if (parent instanceof HTMLElement) return parent
      parent = parent.parentElement
    }
  }
  return null
}

/** Read data-annotation-id from an event's currentTarget. */
export function annotationId(e: { currentTarget: EventTarget | null }): string | undefined {
  return asHTMLElement(e.currentTarget)?.dataset.annotationId
}

/** Check whether an event's target is inside a selector.
 * Returns the target as HTMLElement if NOT inside, null otherwise.
 */
export function eventTargetOutside(
  e: { target: EventTarget | null },
  ...selectors: string[]
): HTMLElement | null {
  const el = asHTMLElement(e.target)
  if (!el) return null
  for (let i = 0; i < selectors.length; i++) {
    if (el.closest(selectors[i])) return null
  }
  return el
}

/** querySelectorAll that yields only HTMLElements, skipping SVG/other Element types. */
export function queryHTMLAll(selector: string): HTMLElement[] {
  const result: HTMLElement[] = []
  document.querySelectorAll(selector).forEach((el) => {
    if (el instanceof HTMLElement) result.push(el)
  })
  return result
}
