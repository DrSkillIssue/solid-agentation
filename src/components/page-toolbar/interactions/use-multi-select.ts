import { createSignal, createEffect, createMemo, on, onCleanup, batch, type Accessor, type Setter } from "solid-js"
import type { HoverInfo, ToolbarSettings } from "../../../types"
import { TEXT_TAGS, MULTI_SELECT_SELECTOR, DRAG_THRESHOLD, ELEMENT_UPDATE_THROTTLE } from "../constants"
import { collectMultiSelectElements, buildMultiSelectInfo } from "../utils/element-utils"
import { asHTMLElement } from "../utils/dom"
import type { PendingAnnotation, MultiSelectState } from "../types"

export function useMultiSelect(
  isActive: Accessor<boolean>,
  settings: Accessor<ToolbarSettings>,
  pendingAnnotation: Accessor<PendingAnnotation | null>,
  setPendingAnnotation: Setter<PendingAnnotation | null>,
  setHoverInfo: Setter<HoverInfo | null>
): MultiSelectState {
  const [isDragging, setIsDragging] = createSignal(false)

  let mouseDownPosRef: { x: number; y: number } | null = null
  let dragStartRef: { x: number; y: number } | null = null
  let dragRectRef: HTMLDivElement | undefined
  let highlightsContainerRef: HTMLDivElement | undefined
  let highlightDivs: HTMLDivElement[] = []
  let lastElementUpdateRef = 0

  const justFinishedDragRef = { current: false }

  const setDragRectRef = (el: HTMLDivElement) => { dragRectRef = el }
  const setHighlightsContainerRef = (el: HTMLDivElement) => { highlightsContainerRef = el }

  const mousedownDeps = createMemo(() => ({
    active: isActive(),
    pending: pendingAnnotation(),
  }))

  // Pointerdown — record drag start position
  createEffect(
    on(mousedownDeps, (deps) => {
      if (!deps.active || deps.pending) return

      const handlePointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return

        const target = asHTMLElement(e.target)
        if (!target) return

        if (target.closest("[data-agentation-toolbar]") || target.closest("[data-agentation-settings]")) return
        if (target.closest("[data-agentation-marker]")) return
        if (target.closest("[data-agentation-popup]")) return

        if (!settings().blockInteractions && (TEXT_TAGS.has(target.tagName) || target.isContentEditable)) {
          return
        }

        mouseDownPosRef = { x: e.clientX, y: e.clientY }
      }

      document.addEventListener("pointerdown", handlePointerDown, true)
      onCleanup(() => document.removeEventListener("pointerdown", handlePointerDown, true))
    })
  )

  // Pointermove — drag rectangle + element highlighting
  createEffect(
    on(mousedownDeps, (deps) => {
      if (!deps.active || deps.pending) return

      const handlePointerMove = (e: PointerEvent) => {
        if (!mouseDownPosRef) return

        const dx = e.clientX - mouseDownPosRef.x
        const dy = e.clientY - mouseDownPosRef.y
        const distance = dx * dx + dy * dy
        const thresholdSq = DRAG_THRESHOLD * DRAG_THRESHOLD

        if (!isDragging() && distance >= thresholdSq) {
          dragStartRef = mouseDownPosRef
          setIsDragging(true)
        }

        if ((isDragging() || distance >= thresholdSq) && dragStartRef) {
          if (dragRectRef) {
            const left = Math.min(dragStartRef.x, e.clientX)
            const top = Math.min(dragStartRef.y, e.clientY)
            const width = Math.abs(e.clientX - dragStartRef.x)
            const height = Math.abs(e.clientY - dragStartRef.y)
            dragRectRef.style.transform = `translate(${left}px, ${top}px)`
            dragRectRef.style.width = `${width}px`
            dragRectRef.style.height = `${height}px`
          }

          const now = Date.now()
          if (now - lastElementUpdateRef < ELEMENT_UPDATE_THROTTLE) return
          lastElementUpdateRef = now

          const startX = dragStartRef.x
          const startY = dragStartRef.y
          const left = Math.min(startX, e.clientX)
          const top = Math.min(startY, e.clientY)
          const right = Math.max(startX, e.clientX)
          const bottom = Math.max(startY, e.clientY)

          const finalElements = collectMultiSelectElements(
            MULTI_SELECT_SELECTOR, left, top, right, bottom
          )

          if (highlightsContainerRef) {
            while (highlightDivs.length > finalElements.length) {
              highlightDivs.pop()!.remove()
            }
            for (let i = 0; i < finalElements.length; i++) {
              let div = highlightDivs[i]
              if (!div) {
                div = document.createElement("div")
                div.setAttribute("data-agentation-element-highlight", "")
                highlightsContainerRef.appendChild(div)
                highlightDivs.push(div)
              }
              div.style.transform = `translate(${finalElements[i].rect.left}px, ${finalElements[i].rect.top}px)`
              div.style.width = `${finalElements[i].rect.width}px`
              div.style.height = `${finalElements[i].rect.height}px`
            }
          }
        }
      }

      document.addEventListener("pointermove", handlePointerMove, { passive: true, capture: true })
      onCleanup(() => document.removeEventListener("pointermove", handlePointerMove, true))
    })
  )

  // Pointerup — finalize selection
  createEffect(
    on(isActive, (active) => {
      if (!active) return

      const handlePointerUp = (e: PointerEvent) => {
        if (e.button !== 0) return

        // If pointerup lands on toolbar/popup/marker, cancel any in-progress drag
        const upTarget = asHTMLElement(e.target)
        if (upTarget && (upTarget.closest("[data-agentation-toolbar]") || upTarget.closest("[data-agentation-popup]") || upTarget.closest("[data-agentation-marker]"))) {
          mouseDownPosRef = null
          dragStartRef = null
          setIsDragging(false)
          highlightDivs = []
          highlightsContainerRef?.replaceChildren()
          return
        }

        const wasDragging = isDragging()
        const dragStart = dragStartRef

        if (isDragging() && dragStart) {
          justFinishedDragRef.current = true

          const left = Math.min(dragStart.x, e.clientX)
          const top = Math.min(dragStart.y, e.clientY)
          const right = Math.max(dragStart.x, e.clientX)
          const bottom = Math.max(dragStart.y, e.clientY)

          const finalElements = collectMultiSelectElements(
            MULTI_SELECT_SELECTOR, left, top, right, bottom
          )

          const x = (e.clientX / window.innerWidth) * 100
          const y = e.clientY + window.scrollY

          if (finalElements.length > 0) {
            const solidMode = settings().solidComponentMode
            const info = buildMultiSelectInfo(finalElements, solidMode)

            setPendingAnnotation({
              x,
              y,
              clientY: e.clientY,
              element: `${finalElements.length} elements: ${info.elementNames.join(", ")}`,
              elementPath: "multi-select",
              boundingBox: info.boundingBox,
              isMultiSelect: true,
              fullPath: info.first.fullPath,
              accessibility: info.first.accessibility,
              computedStyles: info.first.computedStylesStr,
              computedStylesObj: info.first.computedStyles,
              nearbyElements: info.first.nearbyElements,
              cssClasses: info.first.cssClasses,
              nearbyText: info.first.nearbyText,
              solidComponents: info.first.solidComponents,
              multiSelectElements: info.multiSelectElements,
            })
          } else {
            const width = Math.abs(right - left)
            const height = Math.abs(bottom - top)

            if (width > 20 && height > 20) {
              setPendingAnnotation({
                x,
                y,
                clientY: e.clientY,
                element: "Area selection",
                elementPath: `region at (${Math.round(left)}, ${Math.round(top)})`,
                boundingBox: {
                  x: left,
                  y: top + window.scrollY,
                  width,
                  height,
                },
                isMultiSelect: true,
              })
            }
          }
          batch(() => {
            setHoverInfo(null)
            setIsDragging(false)
          })
        } else if (wasDragging) {
          justFinishedDragRef.current = true
          setIsDragging(false)
        } else {
          setIsDragging(false)
        }

        mouseDownPosRef = null
        dragStartRef = null
        highlightDivs = []
        highlightsContainerRef?.replaceChildren()
      }

      document.addEventListener("pointerup", handlePointerUp, true)
      onCleanup(() => document.removeEventListener("pointerup", handlePointerUp, true))
    })
  )

  return {
    isDragging,
    setDragRectRef,
    setHighlightsContainerRef,
    justFinishedDragRef,
  }
}
