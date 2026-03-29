import { extractMeaningfulClass } from "./class-utils"
import { HASH_SUFFIX_REGEX, SHORT_ALPHA_REGEX, WHITESPACE_REGEX } from "./constants"
import { getTagLower } from "./tag-utils"

export function getElementPath(target: HTMLElement, maxDepth = 4): string {
  const parts: string[] = []
  let current: HTMLElement | null = target
  let depth = 0

  while (current && depth < maxDepth) {
    const tag = getTagLower(current)
    if (tag === "html" || tag === "body") break

    const id = current.id
    if (id) {
      parts.push(`#${id}`)
      current = current.parentElement
      depth++
      continue
    }

    const className = current.className
    if (!className || typeof className !== "string") {
      parts.push(tag)
      current = current.parentElement
      depth++
      continue
    }

    let identifier = tag
    const classes = className.split(WHITESPACE_REGEX)
    for (let i = 0; i < classes.length; i++) {
      const c = classes[i]
      if (c.length <= 2 || SHORT_ALPHA_REGEX.test(c) || HASH_SUFFIX_REGEX.test(c)) continue
      const underscoreIdx = c.indexOf("_")
      identifier = `.${underscoreIdx > 0 ? c.slice(0, underscoreIdx) : c}`
      break
    }

    parts.push(identifier)
    current = current.parentElement
    depth++
  }

  parts.reverse()
  return parts.join(" > ")
}

export function getFullElementPath(target: HTMLElement): string {
  const parts: string[] = []
  let current: HTMLElement | null = target

  while (current) {
    const tag = getTagLower(current)
    if (tag === "html") break

    if (current.id) {
      parts.push(`${tag}#${current.id}`)
      current = current.parentElement
      continue
    }

    const className = current.className
    if (!className || typeof className !== "string") {
      parts.push(tag)
      current = current.parentElement
      continue
    }

    const cls = extractMeaningfulClass(className)
    parts.push(cls ? `${tag}.${cls}` : tag)
    current = current.parentElement
  }

  parts.reverse()
  return parts.join(" > ")
}
