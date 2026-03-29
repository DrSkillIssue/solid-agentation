import { createSignal, createEffect, createMemo, on, onCleanup, type Accessor } from "solid-js"
import type { HoverInfo, ToolbarSettings } from "../../../types"
import { identifyElementWithSolid } from "../utils/element-utils"
import { elementAtPoint } from "../utils/dom"
import type { PendingAnnotation, HoverState } from "../types"

export function useHover(
  isActive: Accessor<boolean>,
  pendingAnnotation: Accessor<PendingAnnotation | null>,
  settings: Accessor<ToolbarSettings>,
  isFrozen: Accessor<boolean>
): HoverState {
  const [hoverInfo, setHoverInfo] = createSignal<HoverInfo | null>(null)
  const [hoverPosition, setHoverPosition] = createSignal({ x: 0, y: 0 })

  let prevElement: string | null = null
  let prevX = 0
  let prevY = 0

  const hoverListenerDeps = createMemo(() => ({
    active: isActive(),
    pending: pendingAnnotation(),
    solidMode: settings().solidComponentMode,
    frozen: isFrozen(),
  }))

  createEffect(
    on(hoverListenerDeps, (deps) => {
      if (!deps.active || deps.pending) return

      const { solidMode, frozen } = deps
      prevElement = null

      const handleMouseMove = (e: MouseEvent) => {
        // In frozen mode, temporarily disable pointer-events override to find real element
        const freezePointerStyle = frozen ? document.getElementById("feedback-freeze-pointer-styles") : null
        if (freezePointerStyle) freezePointerStyle.remove()

        const elementUnder = elementAtPoint(e.clientX, e.clientY)

        if (freezePointerStyle) document.head.appendChild(freezePointerStyle)

        if (!elementUnder || elementUnder.closest("[data-agentation-toolbar]") || elementUnder.closest("[data-agentation-settings]")) {
          if (prevElement !== null) {
            prevElement = null
            setHoverInfo(null)
          }
          return
        }

        const { elementName, path } = identifyElementWithSolid(elementUnder, solidMode)
        const rect = elementUnder.getBoundingClientRect()

        if (elementName !== prevElement) {
          prevElement = elementName
          setHoverInfo({ element: elementName, elementPath: path, rect })
        }

        if (e.clientX !== prevX || e.clientY !== prevY) {
          prevX = e.clientX
          prevY = e.clientY
          setHoverPosition({ x: e.clientX, y: e.clientY })
        }
      }

      document.addEventListener("mousemove", handleMouseMove)
      onCleanup(() => document.removeEventListener("mousemove", handleMouseMove))
    })
  )

  return { hoverInfo, setHoverInfo, hoverPosition }
}
