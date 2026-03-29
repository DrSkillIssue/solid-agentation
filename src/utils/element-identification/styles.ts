import { formatAllColorValues, formatColorValue } from "./color-format"
import {
  CONTAINER_ELEMENTS,
  DEFAULT_STYLE_VALUES,
  FORENSIC_PROPERTY_PAIRS,
  FORM_INPUT_ELEMENTS,
  MEDIA_ELEMENTS,
  STYLE_PROPS_BUTTON,
  STYLE_PROPS_CONTAINER,
  STYLE_PROPS_DEFAULT,
  STYLE_PROPS_MEDIA,
  STYLE_PROPS_TEXT,
  SVG_MEANINGFUL_NONE_PROPS,
  SVG_SHAPE_SELECTOR,
  TEXT_ELEMENTS,
} from "./constants"
import { getTagLower } from "./tag-utils"

const computedStyleCache = new WeakMap<Element, CSSStyleDeclaration>()
const svgShapeCache = new WeakMap<Element, Element | null>()

export function getCachedComputedStyle(element: Element): CSSStyleDeclaration {
  let style = computedStyleCache.get(element)
  if (!style) {
    style = window.getComputedStyle(element)
    computedStyleCache.set(element, style)
  }
  return style
}

function getStylePropsForTag(
  tag: string,
  target: HTMLElement
): readonly (readonly [string, string])[] {
  if (TEXT_ELEMENTS.has(tag)) return STYLE_PROPS_TEXT
  if (tag === "button") return STYLE_PROPS_BUTTON
  if (tag === "a" && target.getAttribute("role") === "button") return STYLE_PROPS_BUTTON
  if (FORM_INPUT_ELEMENTS.has(tag)) return STYLE_PROPS_BUTTON
  if (MEDIA_ELEMENTS.has(tag)) return STYLE_PROPS_MEDIA
  if (CONTAINER_ELEMENTS.has(tag)) return STYLE_PROPS_CONTAINER
  return STYLE_PROPS_DEFAULT
}

function extractSvgShapeStyles(shapeChild: Element, result: Map<string, string>): void {
  const childStyles = getCachedComputedStyle(shapeChild)
  const childFill = childStyles.getPropertyValue("fill")
  const childStroke = childStyles.getPropertyValue("stroke")

  if (childFill && childFill !== "none") {
    result.set("fill", formatColorValue(childFill))
  }
  if (childStroke && childStroke !== "none") {
    result.set("stroke", formatColorValue(childStroke))
  }
}

export function getDetailedComputedStyles(target: HTMLElement): Map<string, string> {
  if (typeof window === "undefined") return new Map()

  const styles = getCachedComputedStyle(target)
  const result = new Map<string, string>()
  const tag = getTagLower(target)
  const props = getStylePropsForTag(tag, target)
  const isSvg = tag === "svg"

  for (let i = 0; i < props.length; i++) {
    const [prop, kebab] = props[i]
    const value = styles.getPropertyValue(kebab)
    if (!value || DEFAULT_STYLE_VALUES.has(value)) {
      if (!(isSvg && value === "none" && SVG_MEANINGFUL_NONE_PROPS.has(prop))) continue
    }

    result.set(prop, formatColorValue(value))
  }

  if (isSvg) {
    let shapeChild = svgShapeCache.get(target)
    if (shapeChild === undefined) {
      shapeChild = target.querySelector(SVG_SHAPE_SELECTOR)
      svgShapeCache.set(target, shapeChild)
    }
    if (!shapeChild) return result

    extractSvgShapeStyles(shapeChild, result)
    const childStrokeWidth = getCachedComputedStyle(shapeChild).getPropertyValue("stroke-width")
    if (childStrokeWidth && childStrokeWidth !== "1" && childStrokeWidth !== "1px") {
      result.set("strokeWidth", childStrokeWidth)
    }
    return result
  }

  if (!CONTAINER_ELEMENTS.has(tag)) return result

  const svgChild = target.querySelector("svg")
  if (!svgChild || target.children.length > 2) return result

  const shapeChild = svgChild.querySelector(SVG_SHAPE_SELECTOR)
  if (shapeChild) {
    extractSvgShapeStyles(shapeChild, result)
  }

  if (result.has("color")) return result

  const svgColor = getCachedComputedStyle(svgChild).getPropertyValue("color")
  if (svgColor && !DEFAULT_STYLE_VALUES.has(svgColor)) {
    result.set("color", formatColorValue(svgColor))
  }

  return result
}

export function getForensicComputedStyles(target: HTMLElement): string {
  if (typeof window === "undefined") return ""

  const styles = getCachedComputedStyle(target)
  const parts: string[] = []

  for (let i = 0; i < FORENSIC_PROPERTY_PAIRS.length; i++) {
    const [, kebab] = FORENSIC_PROPERTY_PAIRS[i]
    const value = styles.getPropertyValue(kebab)
    if (value && !DEFAULT_STYLE_VALUES.has(value)) {
      parts.push(`${kebab}: ${formatAllColorValues(value)}`)
    }
  }

  return parts.join("; ")
}

export function parseComputedStylesString(stylesStr: string | undefined): Map<string, string> | undefined {
  if (!stylesStr) return undefined

  const result = new Map<string, string>()
  let start = 0
  const len = stylesStr.length

  while (start < len) {
    let end = stylesStr.indexOf(";", start)
    if (end === -1) end = len

    const colonIndex = stylesStr.indexOf(":", start)
    if (colonIndex <= start || colonIndex >= end) {
      start = end + 1
      continue
    }

    let keyStart = start
    let keyEnd = colonIndex
    while (keyStart < keyEnd && stylesStr.charCodeAt(keyStart) === 32) keyStart++
    while (keyEnd > keyStart && stylesStr.charCodeAt(keyEnd - 1) === 32) keyEnd--

    let valStart = colonIndex + 1
    let valEnd = end
    while (valStart < valEnd && stylesStr.charCodeAt(valStart) === 32) valStart++
    while (valEnd > valStart && stylesStr.charCodeAt(valEnd - 1) === 32) valEnd--

    if (keyEnd > keyStart && valEnd > valStart) {
      result.set(stylesStr.slice(keyStart, keyEnd), stylesStr.slice(valStart, valEnd))
    }

    start = end + 1
  }

  return result.size > 0 ? result : undefined
}
