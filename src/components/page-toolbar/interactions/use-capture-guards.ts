import { onMount, onCleanup, type Accessor, type Setter } from "solid-js"

function resolveTarget(target: EventTarget | null, selector: string): HTMLElement | null {
  if (!(target instanceof Element)) return null
  const el = target.closest(selector)
  if (!(el instanceof HTMLElement)) return null
  return el
}

export function useCaptureGuards(
  isActive: Accessor<boolean>,
  setIsActive: Setter<boolean>,
  startToolbarDrag: (clientX: number, clientY: number, parent: HTMLElement | null) => void,
  interceptedCollapsedRef: { current: boolean }
) {
  let interceptedExitPointerDownRef = false

  type CaptureGuardTarget =
    | { kind: "exit" }
    | { kind: "collapsed"; container: HTMLElement }

  const getCaptureGuardTarget = (target: EventTarget | null): CaptureGuardTarget | null => {
    if (isActive()) {
      if (resolveTarget(target, "[data-agentation-exit-button]")) {
        return { kind: "exit" }
      }
      return null
    }

    const container = resolveTarget(target, "[data-agentation-container][data-expanded='false']")
    if (container) return { kind: "collapsed", container }
    return null
  }

  const stopCapturedEvent = (e: Event, preventDefault: boolean) => {
    if (preventDefault) e.preventDefault()
    e.stopPropagation()
    e.stopImmediatePropagation()
  }

  onMount(() => {
    const handlePointerDownCapture = (e: PointerEvent) => {
      if (e.button !== 0) return

      interceptedExitPointerDownRef = false

      const guardTarget = getCaptureGuardTarget(e.target)
      if (!guardTarget) return

      stopCapturedEvent(e, false)

      if (guardTarget.kind === "exit") {
        interceptedExitPointerDownRef = true
      }
    }

    const handleMouseDownCapture = (e: MouseEvent) => {
      if (e.button !== 0) return

      const guardTarget = getCaptureGuardTarget(e.target)
      if (!guardTarget) return

      stopCapturedEvent(e, true)

      if (guardTarget.kind === "exit") {
        interceptedExitPointerDownRef = true
        return
      }

      if (!interceptedCollapsedRef.current) {
        interceptedCollapsedRef.current = true
        startToolbarDrag(e.clientX, e.clientY, guardTarget.container.parentElement)
      }
    }

    const handleClickCapture = (e: MouseEvent) => {
      if (e.detail === 0) return

      const guardTarget = getCaptureGuardTarget(e.target)
      if (!guardTarget) return

      stopCapturedEvent(e, true)

      if (guardTarget.kind === "exit") {
        if (interceptedExitPointerDownRef) {
          setIsActive(false)
        }
        interceptedExitPointerDownRef = false
      }
    }

    window.addEventListener("pointerdown", handlePointerDownCapture, true)
    window.addEventListener("mousedown", handleMouseDownCapture, true)
    window.addEventListener("click", handleClickCapture, true)

    onCleanup(() => {
      window.removeEventListener("pointerdown", handlePointerDownCapture, true)
      window.removeEventListener("mousedown", handleMouseDownCapture, true)
      window.removeEventListener("click", handleClickCapture, true)
    })
  })
}
