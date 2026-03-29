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
  getElementContentSnapshot,
  getCachedComputedStyle,
  normalizeContent,
  TEXT_TAG_NAMES,
} from "./element-identification"

export { loadAnnotations, saveAnnotations, clearAnnotations, getStorageKey } from "./storage"

export {
  initSolidDetection,
  rescanComponents,
  getSolidComponentName,
  isSolidDetectionAvailable,
  isSolidDevtoolsAvailable,
  isSolidElement,
  clearSolidDetectionCache,
  type SolidDetectionMode,
  type SolidDetectionConfig,
  type SolidComponentInfo,
} from "./solid-detection"
