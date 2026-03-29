import { createMemo, Show, type Accessor, type JSX } from "solid-js"
import { AnnotationPopup, type AnnotationPopupHandle } from "../annotation-popup"
import { IconPlus } from "../icons"
import { parseComputedStylesString } from "../../utils/element-identification"
import type { Annotation, HoverInfo } from "../../types"
import type { PendingAnnotation } from "./types"

type InteractiveOverlayProps = {
  isActive: Accessor<boolean>
  pendingAnnotation: Accessor<PendingAnnotation | null>
  editingAnnotation: Accessor<Annotation | null>
  isScrolling: Accessor<boolean>
  isDragging: Accessor<boolean>
  hoverInfo: Accessor<HoverInfo | null>
  hoverPosition: Accessor<{ x: number; y: number }>
  hoveredMarkerId: Accessor<string | null>
  annotationById: Accessor<Map<string, Annotation>>
  scrollY: Accessor<number>
  windowSize: Accessor<{ width: number; height: number }>
  annotationColor: Accessor<string>
  colorBorder80: Accessor<string>
  colorBg0A: Accessor<string>
  colorBorder99: Accessor<string>
  colorBg0D: Accessor<string>
  pendingExiting: Accessor<boolean>
  editExiting: Accessor<boolean>
  isDarkMode: Accessor<boolean>
  modifierHeld: Accessor<boolean>
  isFrozen: Accessor<boolean>
  setPendingPopupHandle: (handle: AnnotationPopupHandle) => void
  setEditPopupHandle: (handle: AnnotationPopupHandle) => void
  setDragRectRef: (element: HTMLDivElement) => void
  setHighlightsContainerRef: (element: HTMLDivElement) => void
  onAddAnnotation: (comment: string) => void
  onCancelAnnotation: () => void
  onUpdateAnnotation: (comment: string) => void
  onCancelEditAnnotation: () => void
}

export function InteractiveOverlay(props: InteractiveOverlayProps) {
  const showHover = createMemo(() =>
    props.hoverInfo()?.rect && !props.pendingAnnotation() && !props.isScrolling() && !props.isDragging()
      ? props.hoverInfo()
      : null
  )

  return (
    <Show when={props.isActive()}>
      <div
        data-agentation-overlay
        data-agentation-toolbar
        data-elevated={props.pendingAnnotation() || props.editingAnnotation() || undefined}
        data-modifier-held={props.modifierHeld() || undefined}
        data-frozen={props.isFrozen() || undefined}
      >
        <Show when={props.modifierHeld() && !props.pendingAnnotation() && !props.editingAnnotation()}>
          <div data-agentation-mode-badge data-animate="enter">
            <kbd>Alt</kbd> + Click to annotate
          </div>
        </Show>

        <Show when={props.isFrozen() && !props.pendingAnnotation() && !props.editingAnnotation()}>
          <div data-agentation-freeze-badge data-animate="enter">
            Page frozen — click to annotate &middot; <kbd>F4</kbd> to unfreeze
          </div>
        </Show>

        <Show when={showHover()}>
          {(info) => (
            <div
              data-agentation-hover-highlight
              data-animate="enter"
              style={{
                left: `${info().rect?.left ?? 0}px`,
                top: `${info().rect?.top ?? 0}px`,
                width: `${info().rect?.width ?? 0}px`,
                height: `${info().rect?.height ?? 0}px`,
                "border-color": props.colorBorder80(),
                "background-color": props.colorBg0A(),
              }}
            />
          )}
        </Show>

        <Show when={props.hoveredMarkerId() && !props.pendingAnnotation() ? props.hoveredMarkerId() : null}>
          {(markerId) => {
            const hoveredAnnotation = () => props.annotationById().get(markerId())
            return (
              <Show when={hoveredAnnotation()?.boundingBox ? hoveredAnnotation() : null}>
                {(annotation) => {
                  const box = () => annotation().boundingBox
                  const isMulti = () => annotation().isMultiSelect
                  const outlineStyle = createMemo((): JSX.CSSProperties => ({
                    left: `${box()?.x ?? 0}px`,
                    top: `${(box()?.y ?? 0) - props.scrollY()}px`,
                    width: `${box()?.width ?? 0}px`,
                    height: `${box()?.height ?? 0}px`,
                    "border-color": isMulti() ? undefined : props.colorBorder99(),
                    "background-color": isMulti() ? undefined : props.colorBg0D(),
                  }))
                  return (
                  <div
                    data-agentation-single-outline={!annotation().isMultiSelect || undefined}
                    data-agentation-multi-outline={annotation().isMultiSelect || undefined}
                    data-animate="enter"
                    style={outlineStyle()}
                  />
                  )
                }}
              </Show>
            )
          }}
        </Show>

        <Show when={showHover()}>
          {(info) => (
            <div
              data-agentation-hover-tooltip
              data-animate="enter"
              style={{
                left: `${Math.max(8, Math.min(props.hoverPosition().x, props.windowSize().width - 100))}px`,
                top: `${Math.max(props.hoverPosition().y - 32, 8)}px`,
              }}
            >
              {info().element}
            </div>
          )}
        </Show>

        <Show when={props.pendingAnnotation()}>
          {(pending) => {
            const pendingPopupStyle = createMemo((): JSX.CSSProperties => ({
              left: `${Math.max(160, Math.min(props.windowSize().width - 160, (pending().x / 100) * props.windowSize().width))}px`,
              ...(pending().clientY > props.windowSize().height - 290
                ? { bottom: `${props.windowSize().height - pending().clientY + 20}px` }
                : { top: `${pending().clientY + 20}px` }),
            }))
            return (
            <>
              <Show when={pending().boundingBox}>
                {(box) => {
                  const pendingOutlineStyle = createMemo((): JSX.CSSProperties => ({
                    left: `${box().x}px`,
                    top: `${box().y - props.scrollY()}px`,
                    width: `${box().width}px`,
                    height: `${box().height}px`,
                    "border-color": pending().isMultiSelect ? undefined : props.colorBorder99(),
                    "background-color": pending().isMultiSelect ? undefined : props.colorBg0D(),
                  }))
                  return (
                  <div
                    data-agentation-single-outline={!pending().isMultiSelect || undefined}
                    data-agentation-multi-outline={pending().isMultiSelect || undefined}
                    data-animate={props.pendingExiting() ? "exit" : "enter"}
                    style={pendingOutlineStyle()}
                  />
                  )
                }}
              </Show>

              <div
                data-agentation-marker
                data-pending="true"
                data-multi-select={pending().isMultiSelect || undefined}
                data-animate={props.pendingExiting() ? "exit" : "enter"}
                style={{
                  left: `${pending().x}%`,
                  top: `${pending().clientY}px`,
                  "background-color": pending().isMultiSelect ? "#34C759" : props.annotationColor(),
                }}
              >
                <IconPlus size={12} width={12} height={12} />
              </div>

              <AnnotationPopup
                ref={props.setPendingPopupHandle}
                element={pending().element}
                selectedText={pending().selectedText}
                computedStyles={pending().computedStylesObj}
                placeholder={
                  pending().element === "Area selection"
                    ? "What should change in this area?"
                    : pending().isMultiSelect
                      ? "Feedback for this group of elements..."
                      : "What should change?"
                }
                onSubmit={props.onAddAnnotation}
                onCancel={props.onCancelAnnotation}
                isExiting={props.pendingExiting()}
                lightMode={!props.isDarkMode()}
                accentColor={pending().isMultiSelect ? "#34C759" : props.annotationColor()}
                style={pendingPopupStyle()}
              />
            </>
            )
          }}
        </Show>

        <Show when={props.editingAnnotation()}>
          {(editing) => {
            const editPopupStyle = createMemo((): JSX.CSSProperties => {
              const { width: winWidth, height: winHeight } = props.windowSize()
              const markerY = editing().isFixed ? editing().y : editing().y - props.scrollY()
              return {
                left: `${Math.max(160, Math.min(winWidth - 160, (editing().x / 100) * winWidth))}px`,
                ...(markerY > winHeight - 290
                  ? { bottom: `${winHeight - markerY + 20}px` }
                  : { top: `${markerY + 20}px` }),
              }
            })
            return (
            <>
              <Show when={editing().boundingBox}>
                {(box) => {
                  const editOutlineStyle = createMemo((): JSX.CSSProperties => ({
                    left: `${box().x}px`,
                    top: `${box().y - props.scrollY()}px`,
                    width: `${box().width}px`,
                    height: `${box().height}px`,
                    "border-color": editing().isMultiSelect ? undefined : props.colorBorder99(),
                    "background-color": editing().isMultiSelect ? undefined : props.colorBg0D(),
                  }))
                  return (
                  <div
                    data-agentation-single-outline={!editing().isMultiSelect || undefined}
                    data-agentation-multi-outline={editing().isMultiSelect || undefined}
                    data-animate="enter"
                    style={editOutlineStyle()}
                  />
                  )
                }}
              </Show>

              <AnnotationPopup
                ref={props.setEditPopupHandle}
                element={editing().element}
                selectedText={editing().selectedText}
                computedStyles={parseComputedStylesString(editing().computedStyles)}
                placeholder="Edit your feedback..."
                initialValue={editing().comment}
                submitLabel="Save"
                onSubmit={props.onUpdateAnnotation}
                onCancel={props.onCancelEditAnnotation}
                isExiting={props.editExiting()}
                lightMode={!props.isDarkMode()}
                accentColor={editing().isMultiSelect ? "#34C759" : props.annotationColor()}
                style={editPopupStyle()}
              />
            </>
            )
          }}
        </Show>

        <Show when={props.isDragging()}>
          <div ref={props.setDragRectRef} data-agentation-drag-selection />
          <div ref={props.setHighlightsContainerRef} data-agentation-highlights-container />
        </Show>
      </div>
    </Show>
  )
}
