import type { SolidDetectionMode } from "./utils/solid-detection"

export type MultiSelectElementInfo = {
  element: string
  content?: string
  fullPath?: string
  cssClasses?: string
  computedStyles?: string
  accessibility?: string
  solidComponents?: string
}

export type Annotation = {
  id: string
  x: number // % of viewport width
  y: number // px from top of document (absolute) OR viewport (if isFixed)
  comment: string
  element: string
  elementPath: string
  timestamp: number
  selectedText?: string
  boundingBox?: { x: number; y: number; width: number; height: number }
  nearbyText?: string
  cssClasses?: string
  nearbyElements?: string
  computedStyles?: string
  fullPath?: string
  accessibility?: string
  isMultiSelect?: boolean
  isFixed?: boolean // true if element has fixed/sticky positioning (marker stays fixed)
  solidComponents?: string
  multiSelectElements?: MultiSelectElementInfo[]
}

export type HoverInfo = {
  element: string
  elementPath: string
  rect: DOMRect | null
}

export type OutputDetailLevel = "compact" | "standard" | "detailed" | "forensic"

export type ToolbarSettings = {
  outputDetail: OutputDetailLevel
  autoClearAfterCopy: boolean
  annotationColor: string
  blockInteractions: boolean
  solidComponentMode: SolidDetectionMode
}

export const DEFAULT_SETTINGS: ToolbarSettings = {
  outputDetail: "standard",
  autoClearAfterCopy: false,
  annotationColor: "#3c82f7",
  blockInteractions: false,
  solidComponentMode: "filtered",
}

export const SOLID_MODE_OPTIONS: { value: SolidDetectionMode; label: string }[] = [
  { value: "filtered", label: "On" },
  { value: "all", label: "Full" },
  { value: "off", label: "Off" },
]

export const OUTPUT_DETAIL_OPTIONS: { value: OutputDetailLevel; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "standard", label: "Standard" },
  { value: "detailed", label: "Detailed" },
  { value: "forensic", label: "Forensic" },
]

export const COLOR_OPTIONS = [
  { value: "#AF52DE", label: "Purple" },
  { value: "#3c82f7", label: "Blue" },
  { value: "#5AC8FA", label: "Cyan" },
  { value: "#34C759", label: "Green" },
  { value: "#FFD60A", label: "Yellow" },
  { value: "#FF9500", label: "Orange" },
  { value: "#FF3B30", label: "Red" },
]

export type DemoAnnotation = {
  selector: string
  comment: string
  selectedText?: string
}

export type AgentationProps = {
  demoAnnotations?: DemoAnnotation[]
  demoDelay?: number
  enableDemoMode?: boolean
  onAnnotationAdd?: (annotation: Annotation) => void
  onAnnotationDelete?: (annotation: Annotation) => void
  onAnnotationUpdate?: (annotation: Annotation) => void
  onAnnotationsClear?: (annotations: Annotation[]) => void
  onCopy?: (markdown: string) => void
  copyToClipboard?: boolean
}
