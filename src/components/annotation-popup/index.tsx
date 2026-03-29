import { createSignal, createEffect, createMemo, onMount, onCleanup, Show, For, type JSX } from "solid-js"

const CAMEL_TO_KEBAB_REGEX = /[A-Z]/g
const HEADER_STYLE: JSX.CSSProperties = { "min-height": "2.75rem" }
const stopPropagation = (e: MouseEvent) => e.stopPropagation()

// Types

export type AnnotationPopupProps = {
  element: string
  timestamp?: string
  selectedText?: string
  placeholder?: string
  initialValue?: string
  submitLabel?: string
  onSubmit: (text: string) => void
  onCancel: () => void
  style?: JSX.CSSProperties
  accentColor?: string
  isExiting?: boolean
  lightMode?: boolean
  computedStyles?: Map<string, string>
  ref?: (handle: AnnotationPopupHandle) => void
}

export type AnnotationPopupHandle = {
  shake: () => void
}

// Component

/**
 * Floating annotation editor clamped to the viewport.
 * @param props Popup content, callbacks, and initial positioning.
 * @returns Popup UI for creating or editing an annotation.
 */
export function AnnotationPopup(props: AnnotationPopupProps) {
  const [text, setText] = createSignal(props.initialValue ?? "")
  const [isShaking, setIsShaking] = createSignal(false)
  const [animState, setAnimState] = createSignal<"initial" | "enter" | "entered" | "exit">("initial")
  const [isFocused, setIsFocused] = createSignal(false)
  const [isStylesExpanded, setIsStylesExpanded] = createSignal(false)
  const [viewportOffset, setViewportOffset] = createSignal({ x: 0, y: 0 })

  // eslint-disable-next-line no-unassigned-vars -- assigned by Solid JSX ref
  let popupRef: HTMLDivElement | undefined
  // eslint-disable-next-line no-unassigned-vars -- assigned by Solid JSX ref
  let textareaRef: HTMLTextAreaElement | undefined

  const adjustPixelValue = (value: string | number | undefined, delta: number): string | undefined => {
    if (value === undefined) return undefined
    if (delta === 0) return typeof value === "number" ? `${value}px` : value
    if (typeof value === "number") return `${value + delta}px`
    if (!value.endsWith("px")) return value
    return `${parseFloat(value) + delta}px`
  }

  const hasStyles = createMemo(() => {
    const styles = props.computedStyles
    return styles !== undefined && styles.size > 0
  })

  let prevStylesRef: Map<string, string> | undefined
  let cachedStyleEntries: { key: string; kebabKey: string; value: string }[] = []

  const styleEntries = createMemo(() => {
    const styles = props.computedStyles
    if (!styles) return []
    if (styles === prevStylesRef) return cachedStyleEntries
    prevStylesRef = styles
    const entries: { key: string; kebabKey: string; value: string }[] = []
    for (const [key, value] of styles) {
      entries.push({
        key,
        kebabKey: key.replace(CAMEL_TO_KEBAB_REGEX, (c) => `-${c.toLowerCase()}`),
        value,
      })
    }
    cachedStyleEntries = entries
    return entries
  })

  const textareaStyle = createMemo((): JSX.CSSProperties => ({
    "border-color": isFocused() ? props.accentColor ?? "#3c82f7" : undefined,
  }))

  const submitStyle = createMemo((): JSX.CSSProperties => ({
    "background-color": props.accentColor ?? "#3c82f7",
    opacity: text().trim().length > 0 ? 1 : 0.4,
  }))

  const popupStyle = createMemo((): JSX.CSSProperties => {
    const style = props.style ?? {}
    const offset = viewportOffset()
    return {
      ...style,
      left: adjustPixelValue(style.left, offset.x),
      top: adjustPixelValue(style.top, offset.y),
      bottom: adjustPixelValue(style.bottom, -offset.y),
    }
  })

  const updateViewportOffset = () => {
    if (typeof window === "undefined" || !popupRef) return

    const rect = popupRef.getBoundingClientRect()
    const edgePadding = 8
    let x = 0
    let y = 0

    if (rect.left < edgePadding) {
      x = edgePadding - rect.left
    } else if (rect.right > window.innerWidth - edgePadding) {
      x = window.innerWidth - edgePadding - rect.right
    }

    if (rect.top < edgePadding) {
      y = edgePadding - rect.top
    } else if (rect.bottom > window.innerHeight - edgePadding) {
      y = window.innerHeight - edgePadding - rect.bottom
    }

    const nextOffset = { x: Math.round(x), y: Math.round(y) }
    const prevOffset = viewportOffset()
    if (nextOffset.x !== prevOffset.x || nextOffset.y !== prevOffset.y) {
      setViewportOffset(nextOffset)
    }
  }

  createEffect(() => {
    if (props.isExiting && animState() !== "exit") {
      setAnimState("exit")
    }
  })

  const shake = () => {
    setIsShaking(true)
    setTimeout(() => {
      setIsShaking(false)
      textareaRef?.focus()
    }, 250)
  }

  onMount(() => {
    props.ref?.({ shake })

    requestAnimationFrame(() => {
      setAnimState("enter")
    })

    const enterTimer = setTimeout(() => {
      setAnimState("entered")
    }, 200)

    const focusTimer = setTimeout(() => {
      if (textareaRef) {
        textareaRef.focus()
        textareaRef.selectionStart = textareaRef.selectionEnd = textareaRef.value.length
        textareaRef.scrollTop = textareaRef.scrollHeight
      }
    }, 50)

    document.addEventListener("keydown", handleKeyDown)
    window.addEventListener("resize", updateViewportOffset)
    requestAnimationFrame(updateViewportOffset)

    const settledTimer = setTimeout(updateViewportOffset, 220)

    onCleanup(() => {
      clearTimeout(enterTimer)
      clearTimeout(focusTimer)
      clearTimeout(settledTimer)
      document.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("resize", updateViewportOffset)
    })
  })

  createEffect(() => {
    props.style
    isStylesExpanded()
    const frame = requestAnimationFrame(updateViewportOffset)
    onCleanup(() => cancelAnimationFrame(frame))
  })

  const handleCancel = () => {
    setAnimState("exit")
    setTimeout(() => {
      props.onCancel()
    }, 150)
  }

  const handleSubmit = () => {
    const trimmed = text().trim()
    if (!trimmed) return
    props.onSubmit(trimmed)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
    if (e.key === "Escape") {
      handleCancel()
    }
  }

  const handleToggleStyles = () => {
    const wasExpanded = isStylesExpanded()
    setIsStylesExpanded(!wasExpanded)
    if (wasExpanded) {
      setTimeout(() => textareaRef?.focus(), 0)
    }
  }

  return (
    <div
      ref={popupRef}
      data-agentation-popup
      data-theme={props.lightMode ? "light" : "dark"}
      data-animate={animState()}
      data-shake={isShaking() || undefined}
      style={popupStyle()}
      onClick={stopPropagation}
    >
      <div data-agentation-popup-header style={HEADER_STYLE}>
        <Show
          when={hasStyles()}
          fallback={<span data-agentation-popup-element>{props.element}</span>}
        >
          <button
            data-agentation-popup-header-toggle
            onClick={handleToggleStyles}
            type="button"
          >
            <svg
              data-agentation-popup-chevron
              data-expanded={isStylesExpanded() || undefined}
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path
                d="M5.5 10.25L9 7.25L5.75 4"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span data-agentation-popup-element>{props.element}</span>
          </button>
        </Show>
        <Show when={props.timestamp}>
          <span data-agentation-popup-timestamp>{props.timestamp}</span>
        </Show>
      </div>

      <Show when={hasStyles()}>
        <div data-agentation-styles-wrapper data-expanded={isStylesExpanded() || undefined}>
          <div data-agentation-styles-inner>
            <div data-agentation-styles-block>
              <For each={styleEntries()}>
                {(entry) => (
                  <div data-agentation-style-line>
                    <span data-agentation-style-property>{entry.kebabKey}</span>
                    : <span data-agentation-style-value>{entry.value}</span>;
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>
      </Show>

      <Show when={props.selectedText} keyed>
        {(selectedText) => (
          <div data-agentation-popup-quote>
            &ldquo;{selectedText.slice(0, 80)}
            {selectedText.length > 80 ? "..." : ""}&rdquo;
          </div>
        )}
      </Show>

      <textarea
        ref={textareaRef}
        data-agentation-popup-textarea
        style={textareaStyle()}
        placeholder={props.placeholder ?? "What should change?"}
        value={text()}
        onInput={(e) => setText(e.currentTarget.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        rows={2}
        onKeyDown={handleKeyDown}
      />

      <div data-agentation-popup-actions>
        <button data-agentation-popup-cancel onClick={handleCancel}>
          Cancel
        </button>
        <button
          data-agentation-popup-submit
          style={submitStyle()}
          onClick={handleSubmit}
          disabled={text().trim().length === 0}
        >
          {props.submitLabel ?? "Add"}
        </button>
      </div>
    </div>
  )
}

export default AnnotationPopup
