import {
  identifyElement,
  getNearbyText,
  getElementClasses,
  getDetailedComputedStyles,
  getForensicComputedStyles,
  getFullElementPath,
  getAccessibilityInfo,
  getNearbyElements,
  getElementContentSnapshot,
} from "../../../utils/element-identification"
import {
  getSolidComponentName,
  isSolidDetectionAvailable,
  type SolidDetectionMode,
} from "../../../utils/solid-detection"
import { MEANINGFUL_TAGS, PRESERVE_PARENT_SELECTION_TAGS } from "../constants"
import { queryHTMLAll } from "./dom"
import type { MultiSelectElementInfo } from "../../../types"

export function identifyElementWithSolid(
  element: HTMLElement,
  solidMode: SolidDetectionMode = "filtered"
): {
  name: string
  elementName: string
  path: string
  solidComponents: string | null
} {
  const { name: elementName, path } = identifyElement(element)

  if (solidMode === "off" || !isSolidDetectionAvailable()) {
    return { name: elementName, elementName, path, solidComponents: null }
  }

  const solidInfo = getSolidComponentName(element, { mode: solidMode })

  return {
    name: solidInfo.path ? `${solidInfo.path} ${elementName}` : elementName,
    elementName,
    path,
    solidComponents: solidInfo.path,
  }
}

export function isMultiSelectableElement(el: HTMLElement): boolean {
  const tagName = el.tagName
  if (MEANINGFUL_TAGS.has(tagName)) return true

  if (el.closest("td, th") && tagName !== "TD" && tagName !== "TH") {
    return false
  }

  if (tagName === "DIV" || tagName === "SPAN") {
    const hasText = el.textContent ? el.textContent.trim().length > 0 : false
    const isInteractive =
      el.onclick !== null ||
      el.getAttribute("role") === "button" ||
      el.getAttribute("role") === "link"

    return (
      (hasText || isInteractive) &&
      !el.querySelector("p, h1, h2, h3, h4, h5, h6, button, a")
    )
  }

  return false
}

export function shouldDropParentWhenChildAlsoSelected(el: HTMLElement): boolean {
  return !PRESERVE_PARENT_SELECTION_TAGS.has(el.tagName)
}

export function combineNameWithContent(name: string, content: string | undefined): string {
  if (!content) return name
  if (name.includes('"') || name.includes("`") || name.includes("[")) return name
  return `${name} "${content}"`
}

let cachedCandidates: HTMLElement[] | null = null
let cachedSelector: string | null = null
let candidateCacheTime = 0
const CANDIDATE_CACHE_TTL = 200

export function invalidateMultiSelectCache(): void {
  cachedCandidates = null
}

export function collectMultiSelectElements(
  selector: string,
  left: number,
  top: number,
  right: number,
  bottom: number
): { element: HTMLElement; rect: DOMRect }[] {
  const allMatching: { element: HTMLElement; rect: DOMRect }[] = []

  const now = Date.now()
  if (!cachedCandidates || cachedSelector !== selector || now - candidateCacheTime > CANDIDATE_CACHE_TTL) {
    cachedCandidates = queryHTMLAll(selector)
    cachedSelector = selector
    candidateCacheTime = now
  }
  const candidates = cachedCandidates

  for (let i = 0; i < candidates.length; i++) {
    const el = candidates[i]
    if (el.closest("[data-agentation-toolbar]") || el.closest("[data-agentation-marker]")) continue

    const rect = el.getBoundingClientRect()
    if (rect.width > window.innerWidth * 0.8 && rect.height > window.innerHeight * 0.5) continue
    if (rect.width < 10 || rect.height < 10) continue

    if (rect.left < right && rect.right > left && rect.top < bottom && rect.bottom > top) {
      if (!isMultiSelectableElement(el)) continue
      allMatching.push({ element: el, rect })
    }
  }

  // O(n) parent-skip: mark elements whose parent is also in the set
  const skipSet = new Set<HTMLElement>()
  for (let i = 0; i < allMatching.length; i++) {
    const el = allMatching[i].element
    if (!shouldDropParentWhenChildAlsoSelected(el)) continue
    for (let j = 0; j < allMatching.length; j++) {
      if (i !== j && el.contains(allMatching[j].element)) {
        skipSet.add(el)
        break
      }
    }
  }

  if (skipSet.size === 0) return allMatching

  const filtered: { element: HTMLElement; rect: DOMRect }[] = []
  for (let i = 0; i < allMatching.length; i++) {
    if (!skipSet.has(allMatching[i].element)) filtered.push(allMatching[i])
  }
  return filtered
}

export function buildMultiSelectInfo(
  elements: { element: HTMLElement; rect: DOMRect }[],
  solidMode: SolidDetectionMode
) {
  let boundsLeft = Infinity
  let boundsTop = Infinity
  let boundsRight = -Infinity
  let boundsBottom = -Infinity

  for (let i = 0; i < elements.length; i++) {
    const rect = elements[i].rect
    if (rect.left < boundsLeft) boundsLeft = rect.left
    if (rect.top < boundsTop) boundsTop = rect.top
    if (rect.right > boundsRight) boundsRight = rect.right
    if (rect.bottom > boundsBottom) boundsBottom = rect.bottom
  }

  const elementNames: string[] = []
  const multiSelectElements: MultiSelectElementInfo[] = []

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i].element
    const info = identifyElementWithSolid(el, solidMode)
    const content = getElementContentSnapshot(el)
    const displayName = combineNameWithContent(info.elementName, content)

    elementNames.push(displayName)
    multiSelectElements.push({
      element: displayName,
      content,
      fullPath: getFullElementPath(el),
      cssClasses: getElementClasses(el),
      computedStyles: getForensicComputedStyles(el),
      accessibility: getAccessibilityInfo(el),
      solidComponents: info.solidComponents ?? undefined,
    })
  }

  const firstElement = elements[0].element

  return {
    elementNames,
    multiSelectElements,
    boundingBox: {
      x: boundsLeft,
      y: boundsTop + window.scrollY,
      width: boundsRight - boundsLeft,
      height: boundsBottom - boundsTop,
    },
    first: {
      computedStylesStr: getForensicComputedStyles(firstElement),
      computedStyles: getDetailedComputedStyles(firstElement),
      fullPath: getFullElementPath(firstElement),
      accessibility: getAccessibilityInfo(firstElement),
      cssClasses: getElementClasses(firstElement),
      nearbyElements: getNearbyElements(firstElement),
      nearbyText: getNearbyText(firstElement),
      solidComponents: multiSelectElements[0]?.solidComponents,
    },
  }
}
