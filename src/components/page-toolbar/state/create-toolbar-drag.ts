import { createSignal, createEffect, on, onCleanup, type Accessor, type Setter } from "solid-js"
import { TOOLBAR_DRAG_THRESHOLD } from "../constants"
import { asHTMLElement } from "../utils/dom"
import type { ToolbarDragStore } from "../types"

export function createToolbarDragStore(
  isActive: Accessor<boolean>,
  setIsActive: Setter<boolean>,
  interceptedCollapsedRef: { current: boolean }
): ToolbarDragStore {
  const [toolbarPosition, setToolbarPosition] = createSignal<{ x: number; y: number } | null>(null)
  const [isDraggingToolbar, setIsDraggingToolbar] = createSignal(false)
  const [dragStartPos, setDragStartPos] = createSignal<{
    x: number
    y: number
    toolbarX: number
    toolbarY: number
  } | null>(null)
  const [dragRotation, setDragRotation] = createSignal(0)

  const justFinishedToolbarDragRef = { current: false }

  const startToolbarDrag = (
    clientX: number,
    clientY: number,
    toolbarParent: HTMLElement | null
  ) => {
    if (!toolbarParent) return

    const rect = toolbarParent.getBoundingClientRect()
    const pos = toolbarPosition()
    const currentX = pos?.x ?? rect.left
    const currentY = pos?.y ?? rect.top

    const randomRotation = (Math.random() - 0.5) * 10
    setDragRotation(randomRotation)

    setDragStartPos({
      x: clientX,
      y: clientY,
      toolbarX: currentX,
      toolbarY: currentY,
    })
  }

  const handleToolbarMouseDown = (e: MouseEvent & { currentTarget: HTMLDivElement }) => {
    const target = asHTMLElement(e.target)
    if (!target) return

    if (target.closest("button") || target.closest("[data-agentation-settings]")) {
      return
    }

    e.preventDefault()
    e.stopPropagation()

    startToolbarDrag(e.clientX, e.clientY, e.currentTarget.parentElement)
  }

  // Drag move/up effect
  createEffect(
    on(dragStartPos, (startPos) => {
      if (!startPos) return

      const handleMouseMove = (e: MouseEvent) => {
        const deltaX = e.clientX - startPos.x
        const deltaY = e.clientY - startPos.y
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

        if (!isDraggingToolbar() && distance > TOOLBAR_DRAG_THRESHOLD) {
          setIsDraggingToolbar(true)
        }

        if (isDraggingToolbar() || distance > TOOLBAR_DRAG_THRESHOLD) {
          let newX = startPos.toolbarX + deltaX
          let newY = startPos.toolbarY + deltaY

          const padding = 20
          const containerWidth = 257
          const circleWidth = 44
          const toolbarHeight = 44

          if (isActive()) {
            newX = Math.max(padding, Math.min(window.innerWidth - containerWidth - padding, newX))
          } else {
            const circleOffset = containerWidth - circleWidth
            const minX = padding - circleOffset
            const maxX = window.innerWidth - padding - circleOffset - circleWidth
            newX = Math.max(minX, Math.min(maxX, newX))
          }

          newY = Math.max(padding, Math.min(window.innerHeight - toolbarHeight - padding, newY))

          setToolbarPosition({ x: newX, y: newY })
        }
      }

      const handleMouseUp = () => {
        const wasDraggingToolbar = isDraggingToolbar()

        if (wasDraggingToolbar) {
          justFinishedToolbarDragRef.current = true
          setTimeout(() => {
            justFinishedToolbarDragRef.current = false
          }, 50)
        } else if (interceptedCollapsedRef.current && !isActive()) {
          setIsActive(true)
        }

        interceptedCollapsedRef.current = false
        setIsDraggingToolbar(false)
        setDragStartPos(null)
      }

      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)

      onCleanup(() => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      })
    })
  )

  const store: ToolbarDragStore = {
    toolbarPosition,
    isDraggingToolbar,
    dragRotation,
    startToolbarDrag,
    handleToolbarMouseDown,
    justFinishedToolbarDragRef,
  }
  return store
}
