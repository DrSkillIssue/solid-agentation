import { createMemo, For, Show, type Accessor, type JSX } from "solid-js"
import type { Annotation } from "../../types"
import { IconClose, IconXmark } from "../icons"

type MarkersLayerProps = {
  fixed: boolean
  markers: Accessor<Annotation[]>
  exitingMarkers?: Accessor<Annotation[]>
  markersVisible: Accessor<boolean>
  markersExiting: Accessor<boolean>
  hoveredMarkerId: Accessor<string | null>
  deletingMarkerId: Accessor<string | null>
  isClearing: Accessor<boolean>
  animatedMarkers: Accessor<Set<string>>
  annotationColor: Accessor<string>
  annotationIndexMap: Accessor<Map<string, number>>
  renumberFrom: Accessor<number | null>
  editingAnnotation: Accessor<Annotation | null>
  themeAttr: Accessor<string>
  getTooltipPosition: (annotation: Annotation) => JSX.CSSProperties
  onMarkerMouseEnter: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onMarkerMouseLeave: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onMarkerClick: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onMarkerContextMenu: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
}

function Marker(props: {
  annotation: Annotation
  index: Accessor<number>
  totalCount: Accessor<number>
  fixed: boolean
  markersExiting: Accessor<boolean>
  hoveredMarkerId: Accessor<string | null>
  deletingMarkerId: Accessor<string | null>
  isClearing: Accessor<boolean>
  animatedMarkers: Accessor<Set<string>>
  annotationColor: Accessor<string>
  annotationIndexMap: Accessor<Map<string, number>>
  renumberFrom: Accessor<number | null>
  editingAnnotation: Accessor<Annotation | null>
  themeAttr: Accessor<string>
  getTooltipPosition: (annotation: Annotation) => JSX.CSSProperties
  onMarkerMouseEnter: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onMarkerMouseLeave: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onMarkerClick: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onMarkerContextMenu: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
}) {
  const isMulti = props.annotation.isMultiSelect
  const id = props.annotation.id
  const DeleteIcon = props.fixed ? IconClose : IconXmark

  const isHovered = () => !props.markersExiting() && props.hoveredMarkerId() === id
  const isDeleting = () => props.deletingMarkerId() === id
  const showDeleteState = () => isHovered() || isDeleting()
  const markerColor = () => (isMulti ? "#34C759" : props.annotationColor())
  const globalIndex = () => props.annotationIndexMap().get(id) ?? 0
  const needsEnterAnimation = () => !props.animatedMarkers().has(id)
  const animClass = () =>
    props.markersExiting()
      ? "exit"
      : props.isClearing()
        ? "clearing"
        : needsEnterAnimation()
          ? "enter"
          : undefined
  const markerStyle = createMemo((): JSX.CSSProperties => ({
    left: `${props.annotation.x}%`,
    top: `${props.annotation.y}px`,
    "background-color": showDeleteState() ? undefined : markerColor(),
    "animation-delay": props.markersExiting()
      ? `${(props.totalCount() - 1 - props.index()) * 20}ms`
      : `${props.index() * 20}ms`,
  }))

  return (
    <div
      data-agentation-marker
      data-annotation-id={id}
      data-fixed={props.fixed || undefined}
      data-hovered={showDeleteState() || undefined}
      data-multi-select={isMulti || undefined}
      data-animate={animClass()}
      style={markerStyle()}
      onMouseEnter={props.onMarkerMouseEnter}
      onMouseLeave={props.onMarkerMouseLeave}
      onClick={props.onMarkerClick}
      onContextMenu={props.onMarkerContextMenu}
    >
      <Show
        when={showDeleteState()}
        fallback={
          <span
            data-agentation-marker-number
            data-renumber={
              (props.renumberFrom() !== null && globalIndex() >= (props.renumberFrom() ?? 0)) ||
              undefined
            }
          >
            {globalIndex() + 1}
          </span>
        }
      >
        <DeleteIcon size={isMulti ? 18 : 16} width={18} height={18} />
      </Show>
      <Show when={isHovered() && !props.editingAnnotation()}>
        <div
          data-agentation-marker-tooltip
          data-theme={props.themeAttr()}
          data-animate="enter"
          style={props.getTooltipPosition(props.annotation)}
        >
          <span data-agentation-marker-quote>
            {props.annotation.element}
            {props.annotation.selectedText &&
              ` "${props.annotation.selectedText.slice(0, 30)}${props.annotation.selectedText.length > 30 ? "..." : ""}"`}
          </span>
          <span data-agentation-marker-note>{props.annotation.comment}</span>
        </div>
      </Show>
    </div>
  )
}

export function MarkersLayer(props: MarkersLayerProps) {
  const totalCount = () => props.markers().length
  const layerAttr = props.fixed ? "data-agentation-fixed-markers-layer" : "data-agentation-markers-layer"

  return (
    <div {...{ [layerAttr]: true }} data-agentation-toolbar>
      <Show when={props.markersVisible()}>
        <For each={props.markers()}>
          {(annotation, index) => (
            <Marker
              annotation={annotation}
              index={index}
              totalCount={totalCount}
              fixed={props.fixed}
              markersExiting={props.markersExiting}
              hoveredMarkerId={props.hoveredMarkerId}
              deletingMarkerId={props.deletingMarkerId}
              isClearing={props.isClearing}
              animatedMarkers={props.animatedMarkers}
              annotationColor={props.annotationColor}
              annotationIndexMap={props.annotationIndexMap}
              renumberFrom={props.renumberFrom}
              editingAnnotation={props.editingAnnotation}
              themeAttr={props.themeAttr}
              getTooltipPosition={props.getTooltipPosition}
              onMarkerMouseEnter={props.onMarkerMouseEnter}
              onMarkerMouseLeave={props.onMarkerMouseLeave}
              onMarkerClick={props.onMarkerClick}
              onMarkerContextMenu={props.onMarkerContextMenu}
            />
          )}
        </For>

        <Show when={!props.fixed && props.exitingMarkers}>
          <For each={props.exitingMarkers!()}>
            {(annotation) => {
              const s = { left: `${annotation.x}%`, top: `${annotation.y}px` }
              return (
                <div
                  data-agentation-marker
                  data-hovered="true"
                  data-multi-select={annotation.isMultiSelect || undefined}
                  data-animate="exit"
                  style={s}
                >
                  <IconXmark size={annotation.isMultiSelect ? 12 : 10} width={12} height={12} />
                </div>
              )
            }}
          </For>
        </Show>
      </Show>
    </div>
  )
}
