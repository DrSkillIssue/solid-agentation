import type { Annotation, OutputDetailLevel } from "../../../types"

function formatComponentChain(solidComponents: string): string {
  let result = ""
  let i = 0
  const len = solidComponents.length

  while (i < len) {
    const open = solidComponents.indexOf("<", i)
    if (open === -1) break
    const close = solidComponents.indexOf(">", open + 1)
    if (close === -1) break

    if (result) result += " > "
    result += solidComponents.slice(open + 1, close)
    i = close + 1
  }

  if (!result && solidComponents) {
    return solidComponents.split(" ").filter(Boolean).join(" > ")
  }

  return result
}

export function generateOutput(
  annotations: Annotation[],
  pathname: string,
  detailLevel: OutputDetailLevel = "standard"
): string {
  const len = annotations.length
  if (len === 0) return ""

  const hasWindow = typeof window !== "undefined"
  const parts: string[] = []
  const viewport = hasWindow ? `${window.innerWidth}×${window.innerHeight}` : "unknown"

  parts.push(`## Page Feedback: ${pathname}`)

  const levelNum =
    detailLevel === "compact" ? 0 : detailLevel === "standard" ? 1 : detailLevel === "detailed" ? 2 : 3

  if (levelNum === 3) {
    parts.push("\n**Environment:**", `- Viewport: ${viewport}`)
    if (hasWindow) {
      parts.push(
        `- URL: ${window.location.href}`,
        `- User Agent: ${navigator.userAgent}`,
        `- Timestamp: ${new Date().toISOString()}`,
        `- Device Pixel Ratio: ${window.devicePixelRatio}`
      )
    }
    parts.push("\n---")
  } else if (levelNum > 0) {
    parts.push(`**Viewport:** ${viewport}`)
  }
  parts.push("")

  for (let i = 0; i < len; i++) {
    const a = annotations[i]
    const num = i + 1

    if (levelNum === 0) {
      const truncated =
        a.selectedText ?
          a.selectedText.length > 30 ?
            ` (re: "${a.selectedText.slice(0, 30)}...")`
          : ` (re: "${a.selectedText}")`
        : ""
      parts.push(`${num}. **${a.element}**: ${a.comment}${truncated}`)
    } else if (levelNum === 3) {
      parts.push(`### ${num}. ${a.element}`)

      if (a.isMultiSelect && a.multiSelectElements && a.multiSelectElements.length > 0) {
        parts.push("")
        for (let j = 0; j < a.multiSelectElements.length; j++) {
          const el = a.multiSelectElements[j]
          parts.push(`#### Element ${j + 1}: ${el.element}`)
          if (el.content) parts.push(`**Content:** "${el.content}"`)
          if (el.solidComponents) {
            parts.push(`**Solid Components:** ${formatComponentChain(el.solidComponents)}`)
          }
          if (el.fullPath) parts.push(`**Full DOM Path:** ${el.fullPath}`)
          if (el.cssClasses) parts.push(`**CSS Classes:** ${el.cssClasses}`)
          if (el.computedStyles) parts.push(`**Computed Styles:** ${el.computedStyles}`)
          if (el.accessibility) parts.push(`**Accessibility:** ${el.accessibility}`)
          parts.push("")
        }
      } else {
        if (a.solidComponents) {
          parts.push(`**Solid Components:** ${formatComponentChain(a.solidComponents)}`)
        }
        if (a.fullPath) parts.push(`**Full DOM Path:** ${a.fullPath}`)
        if (a.cssClasses) parts.push(`**CSS Classes:** ${a.cssClasses}`)
        if (a.computedStyles) parts.push(`**Computed Styles:** ${a.computedStyles}`)
        if (a.accessibility) parts.push(`**Accessibility:** ${a.accessibility}`)
      }

      if (a.boundingBox) {
        const { x, y, width, height } = a.boundingBox
        parts.push(
          `**Selection Bounds:** x:${(x + 0.5) | 0}, y:${(y + 0.5) | 0} (${(width + 0.5) | 0}×${(height + 0.5) | 0}px)`
        )
      }
      const xRounded = ((a.x * 10 + 0.5) | 0) / 10
      parts.push(`**Annotation at:** ${xRounded}% from left, ${(a.y + 0.5) | 0}px from top`)
      if (a.selectedText) parts.push(`**Selected text:** "${a.selectedText}"`)
      if (a.nearbyText && !a.selectedText) parts.push(`**Context:** ${a.nearbyText.slice(0, 100)}`)
      if (a.nearbyElements) parts.push(`**Nearby Elements:** ${a.nearbyElements}`)
      parts.push(`**Feedback:** ${a.comment}`, "")
    } else {
      const elementWithSolid = a.solidComponents ? `${a.solidComponents} ${a.element}` : a.element
      parts.push(`### ${num}. ${elementWithSolid}`)
      parts.push(`**Location:** ${a.elementPath}`)
      if (levelNum === 2) {
        if (a.cssClasses) parts.push(`**Classes:** ${a.cssClasses}`)
        if (a.boundingBox) {
          const { x, y, width, height } = a.boundingBox
          parts.push(
            `**Position:** ${(x + 0.5) | 0}px, ${(y + 0.5) | 0}px (${(width + 0.5) | 0}×${(height + 0.5) | 0}px)`
          )
        }
      }
      if (a.selectedText) parts.push(`**Selected text:** "${a.selectedText}"`)
      if (levelNum === 2 && a.nearbyText && !a.selectedText) {
        parts.push(`**Context:** ${a.nearbyText.slice(0, 100)}`)
      }
      parts.push(`**Feedback:** ${a.comment}`, "")
    }
  }

  return parts.join("\n").trim()
}
