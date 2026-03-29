import "./styles/index.css"
import "../annotation-popup/annotation-popup.css"
import { createSignal, createEffect, on, onMount, onCleanup, Show, type JSX } from "solid-js"
import { Portal } from "solid-js/web"
import type { AnnotationPopupHandle } from "../annotation-popup"
import { initSolidDetection } from "../../utils/solid-detection"
import type { Annotation, AgentationProps } from "../../types"
import { annotationId } from "./utils/dom"

import { createAnnotationStore } from "./state/create-annotation-store"
import { createSettingsStore } from "./state/create-settings"
import { createToolbarDragStore } from "./state/create-toolbar-drag"

import { useScrollResize } from "./interactions/use-scroll-resize"
import { useHover } from "./interactions/use-hover"
import { useClickAnnotate } from "./interactions/use-click-annotate"
import { useMultiSelect } from "./interactions/use-multi-select"
import { useCaptureGuards } from "./interactions/use-capture-guards"
import { useDomEffects } from "./interactions/use-dom-effects"

import { ToolbarShell } from "./toolbar-shell"
import { MarkersLayer } from "./markers-layer"
import { InteractiveOverlay } from "./interactive-overlay"

let hasPlayedEntranceAnimation = false

export function Agentation(props: AgentationProps = {}) {
  const [isActive, setIsActive] = createSignal(false)
  const [showMarkers, setShowMarkers] = createSignal(true)
  const [mounted, setMounted] = createSignal(false)
  const [showEntranceAnimation, setShowEntranceAnimation] = createSignal(false)

  const pathname = typeof window !== "undefined" ? window.location.pathname : "/"

  // State stores
  const settingsStore = createSettingsStore(mounted)
  const annotationStore = createAnnotationStore(pathname, settingsStore.settings, props)
  const interceptedCollapsedRef = { current: false }
  const toolbarDrag = createToolbarDragStore(isActive, setIsActive, interceptedCollapsedRef)

  // Interactions
  const { scrollY, isScrolling, windowSize } = useScrollResize()
  const domEffects = useDomEffects(
    isActive,
    settingsStore.settings,
    annotationStore.pendingAnnotation,
    annotationStore.editingAnnotation,
    showMarkers,
    settingsStore.setShowSettings,
    annotationStore.setAnimatedMarkers,
    annotationStore.annotations
  )

  const { hoverInfo, setHoverInfo, hoverPosition } = useHover(
    isActive, annotationStore.pendingAnnotation, settingsStore.settings, domEffects.isFrozen
  )

  const multiSelect = useMultiSelect(
    isActive,
    settingsStore.settings,
    annotationStore.pendingAnnotation,
    annotationStore.setPendingAnnotation,
    setHoverInfo
  )

  const popupHandleRef: { current: AnnotationPopupHandle | undefined } = { current: undefined }
  const editPopupHandleRef: { current: AnnotationPopupHandle | undefined } = { current: undefined }

  useClickAnnotate(
    isActive,
    settingsStore.settings,
    annotationStore.pendingAnnotation,
    annotationStore.editingAnnotation,
    annotationStore.setPendingAnnotation,
    setHoverInfo,
    popupHandleRef,
    editPopupHandleRef,
    multiSelect.justFinishedDragRef,
    domEffects.isFrozen
  )

  useCaptureGuards(
    isActive,
    setIsActive,
    toolbarDrag.startToolbarDrag,
    interceptedCollapsedRef
  )

  // Mount and load
  onMount(() => {
    setMounted(true)
    settingsStore.loadStored()
    annotationStore.loadStored()

    if (!hasPlayedEntranceAnimation) {
      setShowEntranceAnimation(true)
      hasPlayedEntranceAnimation = true
      const entranceTimer = setTimeout(() => setShowEntranceAnimation(false), 750)
      onCleanup(() => clearTimeout(entranceTimer))
    }

    initSolidDetection()
  })

  // Save annotations on change
  createEffect(
    on(annotationStore.annotations, (anns) => {
      if (!mounted()) return
      annotationStore.persistAnnotations(anns)
    }, { defer: true })
  )

  // Reset pending/editing when deactivating
  createEffect(
    on(isActive, (active) => {
      if (!active) {
        annotationStore.setPendingAnnotation(null)
        annotationStore.setEditingAnnotation(null)
        setHoverInfo(null)
      }
    })
  )

  // Keyboard shortcuts
  onMount(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !annotationStore.pendingAnnotation() && isActive()) {
        setIsActive(false)
      }
      // Ctrl+Shift+B or Cmd+Shift+B toggles block-interactions while in feedback mode
      if (e.code === "KeyB" && e.shiftKey && (e.ctrlKey || e.metaKey) && isActive()) {
        e.preventDefault()
        settingsStore.setSettings((s) => ({ ...s, blockInteractions: !s.blockInteractions }))
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    onCleanup(() => document.removeEventListener("keydown", handleKeyDown))
  })

  // Stable event handlers
  const handleToggleFreeze = (e: MouseEvent) => { e.stopPropagation() }
  const handleToggleFreezeDown = (e: PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    e.stopImmediatePropagation()
    domEffects.toggleFreeze()
  }
  const handleToggleMarkers = (e: MouseEvent) => { e.stopPropagation(); setShowMarkers(!showMarkers()) }
  const handleCopyOutput = (e: MouseEvent) => { e.stopPropagation(); annotationStore.copyOutput() }
  const handleClearAll = (e: MouseEvent) => { e.stopPropagation(); annotationStore.clearAll() }
  const handleToggleSettings = (e: MouseEvent) => { e.stopPropagation(); settingsStore.setShowSettings(!settingsStore.showSettings()) }
  const handleDeactivate = (e: MouseEvent) => { e.stopPropagation(); setIsActive(false) }
  const handleToggleDarkMode = () => settingsStore.setIsDarkMode(!settingsStore.isDarkMode())
  const handleSettingsClick = (e: MouseEvent) => e.stopPropagation()
  const handleContainerClick = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (toolbarDrag.justFinishedToolbarDragRef.current) return
    setIsActive(true)
  }

  const handleMarkerMouseLeave = () => annotationStore.setHoveredMarkerId(null)
  const handleMarkerClick = (e: MouseEvent) => {
    e.stopPropagation()
    const id = annotationId(e)
    if (id && !domEffects.markersExiting()) annotationStore.deleteAnnotation(id)
  }
  const handleMarkerContextMenu = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const id = annotationId(e)
    if (id && !domEffects.markersExiting()) {
      const ann = annotationStore.annotationById().get(id)
      if (ann) annotationStore.startEditAnnotation(ann)
    }
  }
  const handleMarkerMouseEnter = (e: MouseEvent) => {
    if (domEffects.markersExiting()) return
    const id = annotationId(e)
    if (id && id !== annotationStore.recentlyAddedIdRef.current) {
      annotationStore.setHoveredMarkerId(id)
    }
  }

  const getTooltipPosition = (annotation: Annotation): JSX.CSSProperties => {
    const tooltipMaxWidth = 200
    const tooltipEstimatedHeight = 80
    const markerSize = 22
    const gap = 10

    const { width: winWidth, height: winHeight } = windowSize()
    const markerX = (annotation.x / 100) * winWidth
    const markerY = typeof annotation.y === "string" ? parseFloat(annotation.y) : annotation.y

    const result: JSX.CSSProperties = {}

    const spaceBelow = winHeight - markerY - markerSize - gap
    if (spaceBelow < tooltipEstimatedHeight) {
      result.top = "auto"
      result.bottom = `calc(100% + ${gap}px)`
    }

    const centerX = markerX - tooltipMaxWidth / 2
    const edgePadding = 10

    if (centerX < edgePadding) {
      const offset = edgePadding - centerX
      result.left = `calc(50% + ${offset}px)`
    } else if (centerX + tooltipMaxWidth > winWidth - edgePadding) {
      const overflow = centerX + tooltipMaxWidth - (winWidth - edgePadding)
      result.left = `calc(50% - ${overflow}px)`
    }

    return result
  }

  const markerLayerProps = {
    markersVisible: domEffects.markersVisible,
    markersExiting: domEffects.markersExiting,
    hoveredMarkerId: annotationStore.hoveredMarkerId,
    deletingMarkerId: annotationStore.deletingMarkerId,
    isClearing: annotationStore.isClearing,
    animatedMarkers: annotationStore.animatedMarkers,
    annotationColor: settingsStore.annotationColor,
    annotationIndexMap: annotationStore.annotationIndexMap,
    renumberFrom: annotationStore.renumberFrom,
    editingAnnotation: annotationStore.editingAnnotation,
    themeAttr: settingsStore.themeAttr,
    getTooltipPosition,
    onMarkerMouseEnter: handleMarkerMouseEnter,
    onMarkerMouseLeave: handleMarkerMouseLeave,
    onMarkerClick: handleMarkerClick,
    onMarkerContextMenu: handleMarkerContextMenu,
  }

  return (
    <Show when={mounted()}>
      <Portal>
        <ToolbarShell
          toolbarPosition={toolbarDrag.toolbarPosition}
          isActive={isActive}
          showEntranceAnimation={showEntranceAnimation}
          isDraggingToolbar={toolbarDrag.isDraggingToolbar}
          dragRotation={toolbarDrag.dragRotation}
          themeAttr={settingsStore.themeAttr}
          hasAnnotations={annotationStore.hasAnnotations}
          annotationsCount={annotationStore.annotationsCount}
          annotationColor={settingsStore.annotationColor}
          isFrozen={domEffects.isFrozen}
          showMarkers={showMarkers}
          copied={annotationStore.copied}
          showSettingsVisible={settingsStore.showSettingsVisible}
          showSettings={settingsStore.showSettings}
          isDarkMode={settingsStore.isDarkMode}
          settings={settingsStore.settings}
          outputDetailLabel={settingsStore.outputDetailLabel}
          solidModeLabel={settingsStore.solidModeLabel}
          currentOutputDetail={settingsStore.currentOutputDetail}
          currentSolidMode={settingsStore.currentSolidMode}
          setSettings={settingsStore.setSettings}
          onContainerClick={handleContainerClick}
          onToolbarMouseDown={toolbarDrag.handleToolbarMouseDown}
          onToggleFreeze={handleToggleFreeze}
          onToggleFreezeDown={handleToggleFreezeDown}
          onToggleMarkers={handleToggleMarkers}
          onCopyOutput={handleCopyOutput}
          onClearAll={handleClearAll}
          onToggleSettings={handleToggleSettings}
          onDeactivate={handleDeactivate}
          onSettingsClick={handleSettingsClick}
          onToggleDarkMode={handleToggleDarkMode}
        />

        <MarkersLayer
          fixed={false}
          markers={annotationStore.normalMarkers}
          exitingMarkers={annotationStore.exitingNormalMarkers}
          {...markerLayerProps}
        />

        <MarkersLayer
          fixed={true}
          markers={annotationStore.fixedMarkers}
          {...markerLayerProps}
        />

        <InteractiveOverlay
          isActive={isActive}
          pendingAnnotation={annotationStore.pendingAnnotation}
          editingAnnotation={annotationStore.editingAnnotation}
          isScrolling={isScrolling}
          isDragging={multiSelect.isDragging}
          hoverInfo={hoverInfo}
          hoverPosition={hoverPosition}
          hoveredMarkerId={annotationStore.hoveredMarkerId}
          annotationById={annotationStore.annotationById}
          scrollY={scrollY}
          windowSize={windowSize}
          annotationColor={settingsStore.annotationColor}
          colorBorder80={settingsStore.colorBorder80}
          colorBg0A={settingsStore.colorBg0A}
          colorBorder99={settingsStore.colorBorder99}
          colorBg0D={settingsStore.colorBg0D}
          pendingExiting={annotationStore.pendingExiting}
          editExiting={annotationStore.editExiting}
          isDarkMode={settingsStore.isDarkMode}
          modifierHeld={domEffects.modifierHeld}
          isFrozen={domEffects.isFrozen}
          setPendingPopupHandle={(h) => { popupHandleRef.current = h }}
          setEditPopupHandle={(h) => { editPopupHandleRef.current = h }}
          setDragRectRef={multiSelect.setDragRectRef}
          setHighlightsContainerRef={multiSelect.setHighlightsContainerRef}
          onAddAnnotation={annotationStore.addAnnotation}
          onCancelAnnotation={annotationStore.cancelAnnotation}
          onUpdateAnnotation={annotationStore.updateAnnotation}
          onCancelEditAnnotation={annotationStore.cancelEditAnnotation}
        />
      </Portal>
    </Show>
  )
}

export default Agentation
