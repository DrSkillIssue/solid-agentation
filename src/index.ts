// Main component
export { Agentation } from "./components/page-toolbar"
export { Agentation as default } from "./components/page-toolbar"

// Popup component (for building custom UIs)
export { AnnotationPopup } from "./components/annotation-popup"
export type { AnnotationPopupProps, AnnotationPopupHandle } from "./components/annotation-popup"

// Icons (for building custom UIs)
export * from "./components/icons"

// Utilities (for building custom UIs)
export {
  identifyElement,
  identifyAnimationElement,
  getElementPath,
  getNearbyText,
  getElementClasses,
  getDetailedComputedStyles,
  getForensicComputedStyles,
  parseComputedStylesString,
  getFullElementPath,
  getAccessibilityInfo,
  getNearbyElements,
} from "./utils/element-identification"

export { loadAnnotations, saveAnnotations, clearAnnotations, getStorageKey } from "./utils/storage"

export {
  initSolidDetection,
  rescanComponents,
  getSolidComponentName,
  isSolidDetectionAvailable,
  isSolidDevtoolsAvailable,
  isSolidElement,
  clearSolidDetectionCache,
} from "./utils/solid-detection"
export type {
  SolidDetectionMode,
  SolidDetectionConfig,
  SolidComponentInfo,
} from "./utils/solid-detection"

// Types
export type {
  Annotation,
  HoverInfo,
  OutputDetailLevel,
  ToolbarSettings,
  DemoAnnotation,
  AgentationProps,
} from "./types"

export { DEFAULT_SETTINGS, OUTPUT_DETAIL_OPTIONS, COLOR_OPTIONS, SOLID_MODE_OPTIONS } from "./types"
