import { extractMeaningfulClass } from "./class-utils"
import {
  FOCUSABLE_TAGS,
  MODULE_CLASS_REGEX,
} from "./constants"
import { getTagLower } from "./tag-utils"

export function getNearbyText(element: HTMLElement): string {
  let result = ""

  const prev = element.previousElementSibling
  if (prev instanceof HTMLElement) {
    const prevText = prev.textContent?.trim()
    if (prevText && prevText.length < 50) {
      result = `[before: "${prevText.slice(0, 40)}"]`
    }
  }

  const ownText = element.textContent?.trim()
  if (ownText && ownText.length < 100) {
    result = result ? result + " " + ownText : ownText
  }

  const next = element.nextElementSibling
  if (next instanceof HTMLElement) {
    const nextText = next.textContent?.trim()
    if (nextText && nextText.length < 50) {
      const afterStr = `[after: "${nextText.slice(0, 40)}"]`
      result = result ? result + " " + afterStr : afterStr
    }
  }

  return result
}

export function getNearbyElements(element: HTMLElement): string {
  const parent = element.parentElement
  if (!parent) return ""

  const children = parent.children
  const childCount = children.length
  if (childCount <= 1) return ""

  const siblingIds: string[] = []
  const maxSiblings = 4

  for (let i = 0; i < childCount && siblingIds.length < maxSiblings; i++) {
    const child = children[i]
    if (child === element || !(child instanceof HTMLElement)) continue

    const sibTag = getTagLower(child)
    const className = child.className
    const cls =
      typeof className === "string" && className
        ? (extractMeaningfulClass(className) ?? "")
        : ""
    const clsPrefix = cls ? `.${cls}` : ""

    if (sibTag === "button" || sibTag === "a") {
      const text = child.textContent?.trim()?.slice(0, 15)
      siblingIds.push(text ? `${sibTag}${clsPrefix} "${text}"` : `${sibTag}${clsPrefix}`)
      continue
    }

    siblingIds.push(`${sibTag}${clsPrefix}`)
  }

  if (siblingIds.length === 0) return ""

  const parentClassName = parent.className
  const parentCls =
    typeof parentClassName === "string" && parentClassName
      ? extractMeaningfulClass(parentClassName)
      : undefined
  const parentId = parentCls ? `.${parentCls}` : getTagLower(parent)

  const suffix = childCount > siblingIds.length + 1 ? ` (${childCount} total in ${parentId})` : ""
  return siblingIds.join(", ") + suffix
}

const reusableSeen = new Set<string>()

export function getElementClasses(target: HTMLElement): string {
  const className = target.className
  if (typeof className !== "string" || !className) return ""

  reusableSeen.clear()
  const result: string[] = []
  let searchStart = 0
  const len = className.length

  while (searchStart < len) {
    // Skip whitespace
    while (searchStart < len && className.charCodeAt(searchStart) <= 32) searchStart++
    if (searchStart >= len) break

    // Find end of token
    let tokenEnd = searchStart
    while (tokenEnd < len && className.charCodeAt(tokenEnd) > 32) tokenEnd++

    const c = className.slice(searchStart, tokenEnd)
    searchStart = tokenEnd

    MODULE_CLASS_REGEX.lastIndex = 0
    const match = MODULE_CLASS_REGEX.exec(c)
    const cleaned = match ? match[1] : c

    if (!reusableSeen.has(cleaned)) {
      reusableSeen.add(cleaned)
      result.push(cleaned)
    }
  }

  return result.join(", ")
}

export function getAccessibilityInfo(target: HTMLElement): string {
  const parts: string[] = []

  const attrs = target.attributes
  let role: string | null = null
  let ariaLabel: string | null = null
  let ariaDescribedBy: string | null = null
  let tabIdx: string | null = null
  let ariaHidden = false

  for (let i = 0; i < attrs.length; i++) {
    const name = attrs[i].name
    switch (name) {
      case "role": role = attrs[i].value; break
      case "aria-label": ariaLabel = attrs[i].value; break
      case "aria-describedby": ariaDescribedBy = attrs[i].value; break
      case "tabindex": tabIdx = attrs[i].value; break
      case "aria-hidden": ariaHidden = attrs[i].value === "true"; break
    }
  }

  if (role) parts.push(`role="${role}"`)
  if (ariaLabel) parts.push(`aria-label="${ariaLabel}"`)
  if (ariaDescribedBy) parts.push(`aria-describedby="${ariaDescribedBy}"`)
  if (tabIdx) parts.push(`tabindex=${tabIdx}`)
  if (ariaHidden) parts.push("aria-hidden")

  const tag = getTagLower(target)
  if (FOCUSABLE_TAGS.has(tag) || tabIdx !== null) parts.push("focusable")

  return parts.join(", ")
}

const ELLIPSIS = "..."

export function isWhitespaceCode(code: number): boolean {
  return (
    code === 0x0009 ||
    code === 0x000a ||
    code === 0x000b ||
    code === 0x000c ||
    code === 0x000d ||
    code === 0x0020 ||
    code === 0x00a0 ||
    code === 0x0085 ||
    code === 0x1680 ||
    (code >= 0x2000 && code <= 0x200a) ||
    code === 0x2028 ||
    code === 0x2029 ||
    code === 0x202f ||
    code === 0x205f ||
    code === 0x3000 ||
    code === 0xfeff
  )
}

export function normalizeContent(value: string, maxLength: number): string | undefined {
  const length = value.length
  if (length === 0) return undefined

  let start = 0
  while (start < length && isWhitespaceCode(value.charCodeAt(start))) {
    start++
  }
  if (start === length) return undefined

  let end = length - 1
  while (end > start && isWhitespaceCode(value.charCodeAt(end))) {
    end--
  }

  let hasInternalWhitespace = false
  for (let i = start; i <= end; i++) {
    if (isWhitespaceCode(value.charCodeAt(i))) {
      hasInternalWhitespace = true
      break
    }
  }

  if (!hasInternalWhitespace) {
    const trimmedLength = end - start + 1
    if (trimmedLength <= maxLength) {
      return start === 0 && end === length - 1 ? value : value.slice(start, end + 1)
    }
    return value.slice(start, start + maxLength) + ELLIPSIS
  }

  // Pre-count output length to size buffer once
  let countLen = 0
  let countPending = false
  for (let i = start; i <= end; i++) {
    if (isWhitespaceCode(value.charCodeAt(i))) {
      if (countLen > 0) countPending = true
    } else {
      if (countPending) { countLen++; countPending = false }
      countLen++
    }
  }

  const needsTruncate = countLen > maxLength
  const bufSize = needsTruncate ? maxLength + 3 : countLen
  const buf: string[] = Array.from({ length: bufSize })
  let outIdx = 0
  let pendingSpace = false

  for (let i = start; i <= end; i++) {
    if (isWhitespaceCode(value.charCodeAt(i))) {
      if (outIdx > 0) pendingSpace = true
      continue
    }

    if (pendingSpace) {
      buf[outIdx++] = " "
      pendingSpace = false
      if (outIdx >= maxLength) {
        buf[outIdx++] = "."; buf[outIdx++] = "."; buf[outIdx++] = "."
        return buf.join("")
      }
    }

    buf[outIdx++] = value[i]
    if (outIdx >= maxLength && needsTruncate) {
      buf[outIdx++] = "."; buf[outIdx++] = "."; buf[outIdx++] = "."
      return buf.join("")
    }
  }

  return buf.join("")
}

export function getElementContentSnapshot(target: HTMLElement, maxLength = 80): string | undefined {
  if (target instanceof HTMLInputElement) {
    const type = target.type
    if (type === "checkbox" || type === "radio") {
      return target.checked ? "checked" : "unchecked"
    }

    const value = target.value
    if (value.length > 0) {
      return normalizeContent(value, maxLength)
    }
  } else if (target instanceof HTMLTextAreaElement) {
    const value = target.value
    if (value.length > 0) {
      return normalizeContent(value, maxLength)
    }
  } else if (target instanceof HTMLSelectElement) {
    const selectedOption = target.selectedOptions.item(0)
    if (selectedOption) {
      const normalized = normalizeContent(selectedOption.textContent ?? "", maxLength)
      if (normalized !== undefined) return normalized
    }
  }

  const ariaLabel = target.getAttribute("aria-label")
  if (ariaLabel !== null) {
    const normalized = normalizeContent(ariaLabel, maxLength)
    if (normalized !== undefined) return normalized
  }

  const title = target.getAttribute("title")
  if (title !== null) {
    const normalized = normalizeContent(title, maxLength)
    if (normalized !== undefined) return normalized
  }

  const textContent = target.textContent
  if (textContent) {
    return normalizeContent(textContent, maxLength)
  }

  return undefined
}
