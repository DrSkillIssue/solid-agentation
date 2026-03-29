import { extractClassWords } from "./class-utils"
import { normalizeContent } from "./context"
import { getElementPath } from "./path-utils"
import { getTagLower } from "./tag-utils"

const CLASS_LABEL_CACHE_LIMIT = 512
const EMPTY_CLASS_LABEL = ""
const identifyResultCache = new WeakMap<HTMLElement, { name: string; path: string }>()
const classLabelCache = new Map<string, string>()

function getTrimmedText(target: HTMLElement): string | undefined {
  const text = target.textContent
  if (text === null) return undefined
  const trimmed = text.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function getReadableText(target: HTMLElement, maxLength: number): string | undefined {
  const raw = target.textContent
  if (raw === null) return undefined
  return normalizeContent(raw, maxLength)
}

function findAncestorByTag(target: HTMLElement, tag: string): HTMLElement | null {
  let current: HTMLElement | null = target
  while (current !== null) {
    if (getTagLower(current) === tag) return current
    current = current.parentElement
  }
  return null
}

function hasCheckboxDescendant(target: HTMLElement): boolean {
  const inputs = target.getElementsByTagName("input")
  for (let i = 0; i < inputs.length; i++) {
    if (inputs[i].type === "checkbox") return true
  }
  return false
}

function getCachedClassLabel(className: string): string | undefined {
  const cached = classLabelCache.get(className)
  if (cached !== undefined) {
    return cached === EMPTY_CLASS_LABEL ? undefined : cached
  }

  const words = extractClassWords(className, 2)
  const label = words.length > 0 ? words.join(" ") : EMPTY_CLASS_LABEL

  if (classLabelCache.size >= CLASS_LABEL_CACHE_LIMIT) {
    classLabelCache.clear()
  }

  classLabelCache.set(className, label)
  return label === EMPTY_CLASS_LABEL ? undefined : label
}

function identifyElementName(target: HTMLElement): string {
  const dataElement = target.dataset.element
  if (dataElement) return dataElement

  const tag = getTagLower(target)

  switch (tag) {
    case "button": {
      const ariaLabel = target.getAttribute("aria-label")
      if (ariaLabel) return `button [${ariaLabel}]`
      const text = getTrimmedText(target)
      return text ? `button "${text.slice(0, 25)}"` : "button"
    }

    case "a": {
      const text = getTrimmedText(target)
      if (text) return `link "${text.slice(0, 25)}"`
      const href = target.getAttribute("href")
      if (href) return `link to ${href.slice(0, 30)}`
      return "link"
    }

    case "input": {
      const type = target.getAttribute("type") || "text"
      const placeholder = target.getAttribute("placeholder")
      if (placeholder) return `input "${placeholder}"`
      const name = target.getAttribute("name")
      if (name) return `input [${name}]`
      return `${type} input`
    }

    case "svg": {
      const parent = target.parentElement
      if (!parent || getTagLower(parent) !== "button") return "icon"
      const btnText = getTrimmedText(parent)
      return btnText ? `icon in "${btnText}" button` : "button icon"
    }

    case "p": {
      const text = getTrimmedText(target)
      if (text) {
        const truncated = text.length > 40 ? `${text.slice(0, 40)}...` : text
        return `paragraph: "${truncated}"`
      }
      return "paragraph"
    }

    case "span":
    case "label": {
      const text = getTrimmedText(target)
      if (text && text.length < 40) return `"${text}"`
      return tag
    }

    case "td":
    case "th": {
      const text = getReadableText(target, 40)
      const hasCheckbox = hasCheckboxDescendant(target)

      if (hasCheckbox && text) return `${tag} checkbox "${text}"`
      if (hasCheckbox) return `${tag} checkbox`
      if (text) return `${tag} "${text}"`
      return tag
    }

    case "li": {
      const text = getTrimmedText(target)
      if (text && text.length < 40) return `list item: "${text.slice(0, 35)}"`
      return "list item"
    }

    case "blockquote":
      return "blockquote"

    case "code": {
      const text = getTrimmedText(target)
      if (text && text.length < 30) return `code: \`${text}\``
      return "code"
    }

    case "pre":
      return "code block"

    case "img": {
      const alt = target.getAttribute("alt")
      return alt ? `image "${alt.slice(0, 30)}"` : "image"
    }

    case "video":
      return "video"

    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6": {
      const text = getTrimmedText(target)
      return text ? `${tag} "${text.slice(0, 35)}"` : tag
    }

    case "path":
    case "circle":
    case "rect":
    case "line":
    case "g": {
      const svg = findAncestorByTag(target, "svg")
      if (svg === null) return "graphic element"
      const parent = svg.parentElement
      if (parent === null) return "graphic element"
      const parentName = identifyElementName(parent)
      return `graphic in ${parentName}`
    }

    case "div":
    case "section":
    case "article":
    case "nav":
    case "header":
    case "footer":
    case "aside":
    case "main": {
      const ariaLabel = target.getAttribute("aria-label")
      if (ariaLabel) return `${tag} [${ariaLabel}]`

      const role = target.getAttribute("role")
      if (role) return role

      const className = target.className
      if (typeof className === "string" && className) {
        const classLabel = getCachedClassLabel(className)
        if (classLabel !== undefined) return classLabel
      }

      return tag === "div" ? "container" : tag
    }

    default:
      return tag
  }
}

export function identifyElement(target: HTMLElement): { name: string; path: string } {
  let cached = identifyResultCache.get(target)
  if (cached) return cached
  cached = { name: identifyElementName(target), path: getElementPath(target) }
  identifyResultCache.set(target, cached)
  return cached
}

export function identifyAnimationElement(target: HTMLElement): string {
  const dataElement = target.dataset.element
  if (dataElement) return dataElement

  const tag = getTagLower(target)

  switch (tag) {
    case "path":
      return "path"
    case "circle":
      return "circle"
    case "rect":
      return "rectangle"
    case "line":
      return "line"
    case "ellipse":
      return "ellipse"
    case "polygon":
      return "polygon"
    case "g":
      return "group"
    case "svg":
      return "svg"

    case "button": {
      const text = getTrimmedText(target)
      return text ? `button "${text}"` : "button"
    }

    case "input":
      return `input (${target.getAttribute("type") || "text"})`

    case "span":
    case "p":
    case "label": {
      const text = getTrimmedText(target)
      return text && text.length < 30 ? `"${text}"` : "text"
    }

    case "div": {
      const className = target.className
      if (typeof className !== "string" || !className) return "container"
      const classLabel = getCachedClassLabel(className)
      return classLabel ?? "container"
    }

    default:
      return tag
  }
}
