import { createSignal, createEffect, createMemo, on, onMount, onCleanup, type Accessor, type Setter } from "solid-js"
import type { Annotation, ToolbarSettings } from "../../../types"
import { CURSOR_STYLES } from "../constants"
import { deepFreeze, deepUnfreeze } from "../utils/freeze"
import { asHTMLElement } from "../utils/dom"
import type { PendingAnnotation } from "../types"

export function useDomEffects(
  isActive: Accessor<boolean>,
  settings: Accessor<ToolbarSettings>,
  pendingAnnotation: Accessor<PendingAnnotation | null>,
  editingAnnotation: Accessor<Annotation | null>,
  showMarkers: Accessor<boolean>,
  setShowSettings: Setter<boolean>,
  setAnimatedMarkers: Setter<Set<string>>,
  annotations: Accessor<Annotation[]>
) {
  const [isFrozen, setIsFrozen] = createSignal(false)
  const [markersVisible, setMarkersVisible] = createSignal(false)
  const [markersExiting, setMarkersExiting] = createSignal(false)
  const [modifierHeld, setModifierHeld] = createSignal(false)

  const toggleFreeze = () => {
    if (isFrozen()) {
      deepUnfreeze()
      setIsFrozen(false)
    } else {
      deepFreeze()
      setIsFrozen(true)
    }
  }

  // Reset state when deactivating
  createEffect(
    on(isActive, (active) => {
      if (!active) {
        setShowSettings(false)
        if (isFrozen()) {
          deepUnfreeze()
          setIsFrozen(false)
        }
      }
    })
  )

  // Custom cursor — reuse single style element across toggles
  let cursorStyle: HTMLStyleElement | undefined
  createEffect(
    on(isActive, (active) => {
      if (!active) return

      if (!cursorStyle) {
        cursorStyle = document.createElement("style")
        cursorStyle.id = "feedback-cursor-styles"
        cursorStyle.textContent = CURSOR_STYLES
      }
      document.head.appendChild(cursorStyle)

      onCleanup(() => cursorStyle?.remove())
    })
  )

  // Marker visibility animation
  const shouldShowMarkers = createMemo(() => isActive() && showMarkers())
  createEffect(
    on(shouldShowMarkers, (show) => {
      if (show) {
        setMarkersExiting(false)
        setMarkersVisible(true)
        setAnimatedMarkers(new Set<string>())
        const currentAnnotations = annotations()
        const timer = setTimeout(() => {
          setAnimatedMarkers((prev) => {
            const newSet = new Set(prev)
            currentAnnotations.forEach((a) => newSet.add(a.id))
            return newSet
          })
        }, 350)
        onCleanup(() => clearTimeout(timer))
      } else if (markersVisible()) {
        setMarkersExiting(true)
        const timer = setTimeout(() => {
          setMarkersVisible(false)
          setMarkersExiting(false)
        }, 250)
        onCleanup(() => clearTimeout(timer))
      }
    })
  )

  // Block native drag/select
  const blockInteractionsDeps = createMemo(() => ({
    active: isActive(),
    block: settings().blockInteractions,
  }))

  createEffect(
    on(blockInteractionsDeps, (deps) => {
      if (!deps.active || !deps.block) return

      const blockEvent = (e: Event) => {
        const target = asHTMLElement(e.target)
        if (!target) return
        if (target.closest("[data-agentation-toolbar]") || target.closest("[data-agentation-popup]") || target.closest("[data-agentation-marker]")) return
        e.preventDefault()
      }

      const blockInteractive = (e: Event) => {
        const target = asHTMLElement(e.target)
        if (!target) return
        if (target.closest("[data-agentation-toolbar]") || target.closest("[data-agentation-popup]") || target.closest("[data-agentation-marker]")) return
        if (target.closest("button, a, input, select, textarea, [role='button'], [onclick]")) {
          e.preventDefault()
          e.stopImmediatePropagation()
        }
      }

      document.addEventListener("pointerdown", blockInteractive, true)
      document.addEventListener("mousedown", blockInteractive, true)
      document.addEventListener("dragstart", blockEvent, true)
      document.addEventListener("selectstart", blockEvent, true)

      onCleanup(() => {
        document.removeEventListener("pointerdown", blockInteractive, true)
        document.removeEventListener("mousedown", blockInteractive, true)
        document.removeEventListener("dragstart", blockEvent, true)
        document.removeEventListener("selectstart", blockEvent, true)
      })
    })
  )

  // Modifier key tracking (Alt held = force-annotate mode)
  // Also F4 shortcut for freeze toggle
  onMount(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActive()) return

      // F4 toggles freeze — works across all browsers, not intercepted by any focused element
      if (e.key === "F4") {
        e.preventDefault()
        e.stopPropagation()
        toggleFreeze()
        return
      }

      // Track modifier key: Alt on all platforms
      if (e.key === "Alt") {
        e.preventDefault()
        setModifierHeld(true)
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") {
        setModifierHeld(false)
      }
    }

    const handleWindowBlur = () => {
      setModifierHeld(false)
    }

    document.addEventListener("keydown", handleKeyDown, true)
    document.addEventListener("keyup", handleKeyUp, true)
    window.addEventListener("blur", handleWindowBlur)

    onCleanup(() => {
      document.removeEventListener("keydown", handleKeyDown, true)
      document.removeEventListener("keyup", handleKeyUp, true)
      window.removeEventListener("blur", handleWindowBlur)
    })
  })

  return {
    isFrozen,
    toggleFreeze,
    markersVisible,
    markersExiting,
    modifierHeld,
  }
}
