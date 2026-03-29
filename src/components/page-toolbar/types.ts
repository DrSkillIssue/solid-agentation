import type { Accessor, Setter } from "solid-js"
import type { Annotation, HoverInfo, ToolbarSettings, MultiSelectElementInfo } from "../../types"

export type PendingAnnotation = {
  x: number
  y: number
  clientY: number
  element: string
  elementPath: string
  selectedText?: string
  boundingBox?: { x: number; y: number; width: number; height: number }
  nearbyText?: string
  cssClasses?: string
  isMultiSelect?: boolean
  isFixed?: boolean
  fullPath?: string
  accessibility?: string
  computedStyles?: string
  computedStylesObj?: Map<string, string>
  nearbyElements?: string
  solidComponents?: string
  multiSelectElements?: MultiSelectElementInfo[]
  /** Stored for deferred forensic computation */
  _targetElement?: HTMLElement
}

export type AnnotationStore = {
  annotations: Accessor<Annotation[]>
  setAnnotations: Setter<Annotation[]>
  pendingAnnotation: Accessor<PendingAnnotation | null>
  setPendingAnnotation: Setter<PendingAnnotation | null>
  editingAnnotation: Accessor<Annotation | null>
  setEditingAnnotation: Setter<Annotation | null>
  pendingExiting: Accessor<boolean>
  editExiting: Accessor<boolean>
  copied: Accessor<boolean>
  isClearing: Accessor<boolean>
  deletingMarkerId: Accessor<string | null>
  renumberFrom: Accessor<number | null>
  exitingMarkers: Accessor<Set<string>>
  animatedMarkers: Accessor<Set<string>>
  setAnimatedMarkers: Setter<Set<string>>
  hoveredMarkerId: Accessor<string | null>
  setHoveredMarkerId: Setter<string | null>
  annotationsCount: Accessor<number>
  hasAnnotations: Accessor<boolean>
  normalMarkers: Accessor<Annotation[]>
  fixedMarkers: Accessor<Annotation[]>
  exitingNormalMarkers: Accessor<Annotation[]>
  annotationIndexMap: Accessor<Map<string, number>>
  annotationById: Accessor<Map<string, Annotation>>
  addAnnotation: (comment: string) => void
  cancelAnnotation: () => void
  deleteAnnotation: (id: string) => void
  startEditAnnotation: (annotation: Annotation) => void
  updateAnnotation: (newComment: string) => void
  cancelEditAnnotation: () => void
  clearAll: () => void
  copyOutput: () => Promise<void>
  recentlyAddedIdRef: { current: string | null }
  loadStored: () => void
  persistAnnotations: (anns: Annotation[]) => void
}

export type SettingsStore = {
  settings: Accessor<ToolbarSettings>
  setSettings: Setter<ToolbarSettings>
  isDarkMode: Accessor<boolean>
  setIsDarkMode: Setter<boolean>
  showSettings: Accessor<boolean>
  setShowSettings: Setter<boolean>
  showSettingsVisible: Accessor<boolean>
  themeAttr: Accessor<string>
  annotationColor: Accessor<string>
  colorBorder80: Accessor<string>
  colorBg0A: Accessor<string>
  colorBorder99: Accessor<string>
  colorBg0D: Accessor<string>
  outputDetailLabel: Accessor<string | undefined>
  solidModeLabel: Accessor<string | undefined>
  currentOutputDetail: Accessor<ToolbarSettings["outputDetail"]>
  currentSolidMode: Accessor<ToolbarSettings["solidComponentMode"]>
  loadStored: () => void
}

export type ToolbarDragStore = {
  toolbarPosition: Accessor<{ x: number; y: number } | null>
  isDraggingToolbar: Accessor<boolean>
  dragRotation: Accessor<number>
  startToolbarDrag: (clientX: number, clientY: number, toolbarParent: HTMLElement | null) => void
  handleToolbarMouseDown: (e: MouseEvent & { currentTarget: HTMLDivElement }) => void
  justFinishedToolbarDragRef: { current: boolean }
}

export type ScrollResizeState = {
  scrollY: Accessor<number>
  isScrolling: Accessor<boolean>
  windowSize: Accessor<{ width: number; height: number }>
}

export type HoverState = {
  hoverInfo: Accessor<HoverInfo | null>
  setHoverInfo: Setter<HoverInfo | null>
  hoverPosition: Accessor<{ x: number; y: number }>
}

export type MultiSelectState = {
  isDragging: Accessor<boolean>
  setDragRectRef: (el: HTMLDivElement) => void
  setHighlightsContainerRef: (el: HTMLDivElement) => void
  justFinishedDragRef: { current: boolean }
}
