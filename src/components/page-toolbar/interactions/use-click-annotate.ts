import { createEffect, on, onCleanup, type Accessor, type Setter } from "solid-js"
import type { Annotation, HoverInfo, ToolbarSettings } from "../../../types"
import type { AnnotationPopupHandle } from "../../annotation-popup"
import {
  getElementClasses,
  getDetailedComputedStyles,
} from "../../../utils/element-identification"
import { identifyElementWithSolid } from "../utils/element-utils"
import { isElementFixed } from "../utils/style-cache"
import { asHTMLElement, elementAtPoint } from "../utils/dom"
import type { PendingAnnotation } from "../types"

export function useClickAnnotate(
  isActive: Accessor<boolean>,
  settings: Accessor<ToolbarSettings>,
  pendingAnnotation: Accessor<PendingAnnotation | null>,
  editingAnnotation: Accessor<Annotation | null>,
  setPendingAnnotation: Setter<PendingAnnotation | null>,
  setHoverInfo: Setter<HoverInfo | null>,
  popupHandleRef: { current: AnnotationPopupHandle | undefined },
  editPopupHandleRef: { current: AnnotationPopupHandle | undefined },
  justFinishedDragRef: { current: boolean },
  isFrozen: Accessor<boolean>
) {
  createEffect(
    on(isActive, (active) => {
      if (!active) return

      let lastPointerDownOnToolbar = false

      const handlePointerDown = (e: PointerEvent) => {
        const t = asHTMLElement(e.target)
        lastPointerDownOnToolbar = !!t && !!(t.closest("[data-agentation-toolbar]") || t.closest("[data-agentation-popup]") || t.closest("[data-agentation-marker]"))
      }

      document.addEventListener("pointerdown", handlePointerDown, true)

      const handleClick = (e: MouseEvent) => {
        if (lastPointerDownOnToolbar) {
          lastPointerDownOnToolbar = false
          return
        }
        if (justFinishedDragRef.current) {
          justFinishedDragRef.current = false
          return
        }

        const target = asHTMLElement(e.target)
        if (!target) return

        if (target.closest("[data-agentation-toolbar]") || target.closest("[data-agentation-settings]")) return
        if (target.closest("[data-agentation-popup]")) return
        if (target.closest("[data-agentation-marker]")) return

        const isInteractive = target.closest(
          "button, a, input, select, textarea, [role='button'], [onclick]"
        )

        const blockInteractions = settings().blockInteractions
        const frozen = isFrozen()
        const solidMode = settings().solidComponentMode

        // Alt+click (or frozen mode) forces annotation on any element, even interactive ones
        const forceAnnotate = e.altKey || frozen

        if (!blockInteractions && !forceAnnotate && isInteractive) return

        if ((blockInteractions || forceAnnotate) && isInteractive) {
          e.preventDefault()
          e.stopImmediatePropagation()
        }

        if (pendingAnnotation()) {
          if (isInteractive && !blockInteractions && !forceAnnotate) return
          e.preventDefault()
          popupHandleRef.current?.shake()
          return
        }

        if (editingAnnotation()) {
          if (isInteractive && !blockInteractions && !forceAnnotate) return
          e.preventDefault()
          editPopupHandleRef.current?.shake()
          return
        }

        e.preventDefault()

        // In frozen mode, temporarily remove our pointer-events:none override to find element underneath
        const freezePointerStyle = document.getElementById("feedback-freeze-pointer-styles")
        if (frozen && freezePointerStyle) freezePointerStyle.remove()

        const elementUnder = elementAtPoint(e.clientX, e.clientY)

        if (frozen && freezePointerStyle) document.head.appendChild(freezePointerStyle)

        if (!elementUnder) return

        const { elementName, path, solidComponents } = identifyElementWithSolid(
          elementUnder,
          solidMode
        )
        const rect = elementUnder.getBoundingClientRect()
        const x = (e.clientX / window.innerWidth) * 100

        const fixed = isElementFixed(elementUnder)
        const y = fixed ? e.clientY : e.clientY + window.scrollY

        const selection = window.getSelection()
        let selectedText: string | undefined
        if (selection && selection.toString().trim().length > 0) {
          selectedText = selection.toString().trim().slice(0, 500)
        }

        const computedStylesObj = getDetailedComputedStyles(elementUnder)

        setPendingAnnotation({
          x,
          y,
          clientY: e.clientY,
          element: elementName,
          elementPath: path,
          selectedText,
          boundingBox: {
            x: rect.left,
            y: fixed ? rect.top : rect.top + window.scrollY,
            width: rect.width,
            height: rect.height,
          },
          cssClasses: getElementClasses(elementUnder),
          isFixed: fixed,
          computedStylesObj,
          solidComponents: solidComponents ?? undefined,
          _targetElement: elementUnder,
        })
        setHoverInfo(null)
      }

      document.addEventListener("click", handleClick, true)
      onCleanup(() => {
        document.removeEventListener("pointerdown", handlePointerDown, true)
        document.removeEventListener("click", handleClick, true)
      })
    })
  )
}
