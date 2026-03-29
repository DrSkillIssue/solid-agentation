// ─── Public Types ───────────────────────────────────────────────────────────

export type SolidDetectionMode = "filtered" | "all" | "off"

export interface SolidDetectionConfig {
  maxComponents?: number
  mode?: SolidDetectionMode
}

export interface SolidComponentInfo {
  path: string | null
  components: string[]
}

// ─── Internal Types ─────────────────────────────────────────────────────────

interface SolidSignalAccessor {
  (): OwnerValue
  length: 0
  name: "bound readSignal"
}

type OwnerValue = Element | OwnerValue[] | SolidSignalAccessor | null | undefined

interface SolidOwner {
  name?: string
  owner?: SolidOwner | null
  owned?: SolidOwner[] | null
  value?: OwnerValue
  component?: ((...args: unknown[]) => unknown) & { displayName?: string }
  sdtSubRoots?: SolidOwner[] | null
}

interface SolidDevtoolsSetup {
  solid: {
    getOwner: () => SolidOwner | null
  }
}

interface OwnerDepthResult {
  owner: SolidOwner
  depth: number
}

declare global {
  // eslint-disable-next-line no-var
  var SolidDevtools$$: SolidDevtoolsSetup | undefined
}

// ─── Constants ──────────────────────────────────────────────────────────────

const SOLID_REFRESH_PREFIX = "[solid-refresh]"
const SOLID_REFRESH_PREFIX_LEN = SOLID_REFRESH_PREFIX.length
const MAX_NAME_LENGTH = 36
const TRUNCATED_NAME_LENGTH = 33
const DEFAULT_MAX_COMPONENTS = 4
const DEFAULT_MODE: SolidDetectionMode = "filtered"
const LOCATION_ATTRIBUTE = "data-source-loc"
const ROOT_SCAN_INTERVAL = 1000
const MAX_KNOWN_ROOTS = 50
const MAX_STACK_SIZE = 256
const MAX_VALUE_WALK = 256
const COMPONENT_CACHE_MAX = 500
const EMPTY_RESULT: SolidComponentInfo = Object.freeze({ path: null, components: [] })

const SKIP_EXACT = new Set([
  "Component", "Fragment", "Suspense", "ErrorBoundary", "Show", "For",
  "Index", "Switch", "Match", "Portal", "Dynamic", "Transition",
  "TransitionGroup", "provider", "Route",
])

const SKIP_FILE_NAMES = new Set(["index", "App", "main", "entry"])

const SKIP_SUFFIXES = ["Provider", "Consumer", "Router", "Context", "Boundary", "Wrapper"] as const

type PrefixCheck = (name: string, firstChar: number) => boolean
const SKIP_PREFIX_CHECKS: ReadonlyArray<PrefixCheck> = [
  (name, fc) => fc === 95 /* _ */ && name.length > 1 && name.charCodeAt(1) === 36 /* $ */,
  (name, fc) => (fc === 73 /* I */ || fc === 79 /* O */) && (name.startsWith("Inner") || name.startsWith("Outer")),
  (name, fc) => fc === 72 /* H */ && name.startsWith("Hot"),
  (name, fc) => fc === 87 /* W */ && name.length > 4 && name.startsWith("With") && name.charCodeAt(4) >= 65 && name.charCodeAt(4) <= 90,
  (name, fc) => fc === 91 /* [ */ && name.startsWith(SOLID_REFRESH_PREFIX),
]

// ─── Module State ───────────────────────────────────────────────────────────

let cachedDevtools: SolidDevtoolsSetup | undefined | null = null
let devtoolsChecked = false
let isInitialized = false
let lastRootScan = 0

const knownRoots = new Set<SolidOwner>()
const componentIncludeCache = new Map<string, boolean>()

// Pre-allocated stacks — intentional new Array(n) for perf
const ownerStack: Array<SolidOwner | undefined> = Array.from({ length: MAX_STACK_SIZE })
const depthStack: Uint8Array = new Uint8Array(MAX_STACK_SIZE)
const valueWalkStack: Array<OwnerValue | undefined> = Array.from({ length: MAX_VALUE_WALK })

// ─── Devtools Access ────────────────────────────────────────────────────────

function getDevtools(): SolidDevtoolsSetup | undefined {
  if (!devtoolsChecked) {
    cachedDevtools = globalThis.SolidDevtools$$
    devtoolsChecked = true
  }
  if (cachedDevtools === undefined) {
    cachedDevtools = globalThis.SolidDevtools$$
  }
  return cachedDevtools ?? undefined
}

function updateKnownRoots(): void {
  const now = performance.now()
  if (now - lastRootScan < ROOT_SCAN_INTERVAL) return

  const setup = getDevtools()
  if (!setup) return

  lastRootScan = now

  const currentOwner = setup.solid.getOwner()
  if (!currentOwner) return

  let root: SolidOwner = currentOwner
  while (root.owner) root = root.owner
  if (knownRoots.size >= MAX_KNOWN_ROOTS) knownRoots.clear()
  knownRoots.add(root)
}

// ─── Component Name Filtering ───────────────────────────────────────────────

function shouldIncludeComponent(name: string, mode: SolidDetectionMode): boolean {
  if (mode === "all") return true

  const cached = componentIncludeCache.get(name)
  if (cached !== undefined) return cached

  const result = shouldIncludeComponentUncached(name)
  if (componentIncludeCache.size >= COMPONENT_CACHE_MAX) componentIncludeCache.clear()
  componentIncludeCache.set(name, result)
  return result
}

function shouldIncludeComponentUncached(name: string): boolean {
  if (SKIP_EXACT.has(name)) return false

  const len = name.length
  if (len === 0) return false

  const firstChar = name.charCodeAt(0)
  const lastChar = name.charCodeAt(len - 1)

  if (lastChar === 114 /* r */ || lastChar === 116 /* t */ || lastChar === 121 /* y */) {
    for (let i = 0; i < SKIP_SUFFIXES.length; i++) {
      if (name.endsWith(SKIP_SUFFIXES[i])) return false
    }
  }

  for (let i = 0; i < SKIP_PREFIX_CHECKS.length; i++) {
    if (SKIP_PREFIX_CHECKS[i](name, firstChar)) return false
  }

  return true
}

// ─── Owner Name Resolution ──────────────────────────────────────────────────

function getNodeName(owner: SolidOwner): string | undefined {
  let name: string | undefined

  const comp = owner.component
  if (typeof comp === "function") {
    const displayName = comp.displayName
    if (typeof displayName === "string" && displayName.length > 0) {
      name = displayName
    }
  }

  if (!name) {
    const ownerName = owner.name
    if (ownerName != null && ownerName.length > 0) {
      name = ownerName
    }
  }

  if (!name) return undefined

  if (
    name.length > SOLID_REFRESH_PREFIX_LEN &&
    name.charCodeAt(0) === 91 &&
    name.charCodeAt(1) === 115 &&
    name.startsWith(SOLID_REFRESH_PREFIX)
  ) {
    name = name.slice(SOLID_REFRESH_PREFIX_LEN)
  }

  if (name.length > MAX_NAME_LENGTH) {
    name = name.slice(0, TRUNCATED_NAME_LENGTH) + "..."
  }

  return name
}

// ─── Owner Tree Traversal ───────────────────────────────────────────────────

function elementContains(el: Element, target: Element): boolean {
  return el === target || el.contains(target)
}

function ownerContainsElement(owner: SolidOwner, element: Element): boolean {
  const value = owner.value
  if (value == null) return false

  if (value instanceof Element) {
    return elementContains(value, element)
  }

  if (Array.isArray(value)) {
    const len = value.length
    if (len === 0) return false

    let hasOnlyElements = true
    for (let i = 0; i < len; i++) {
      const item = value[i]
      if (item instanceof Element) {
        if (elementContains(item, element)) return true
      } else if (item != null) {
        hasOnlyElements = false
        break
      }
    }
    if (hasOnlyElements) return false
  }

  valueWalkStack[0] = value
  let vStackLen = 1

  while (vStackLen > 0) {
    const val = valueWalkStack[--vStackLen]
    valueWalkStack[vStackLen] = undefined
    if (val == null) continue

    if (val instanceof Element) {
      if (elementContains(val, element)) return true
      continue
    }

    if (Array.isArray(val)) {
      for (let i = val.length - 1; i >= 0 && vStackLen < MAX_VALUE_WALK; i--) {
        valueWalkStack[vStackLen++] = val[i]
      }
      continue
    }

    if (typeof val === "function" && val.length === 0 && vStackLen < MAX_VALUE_WALK) {
      try {
        valueWalkStack[vStackLen++] = val()
      } catch {
        /* disposed signal */
      }
    }
  }

  return false
}

function findDeepestComponentForElement(
  root: SolidOwner,
  element: Element
): OwnerDepthResult | null {
  const rootOwned = root.owned
  const rootSubRoots = root.sdtSubRoots
  const hasChildren = (rootOwned && rootOwned.length > 0) || (rootSubRoots && rootSubRoots.length > 0)

  if (!hasChildren && typeof root.component !== "function") {
    return null
  }

  let bestOwner: SolidOwner | null = null
  let bestDepth = -1

  ownerStack[0] = root
  depthStack[0] = 0
  let stackLen = 1

  while (stackLen > 0) {
    stackLen--
    const owner = ownerStack[stackLen]
    const depth = depthStack[stackLen]
    ownerStack[stackLen] = undefined

    if (!owner || depth === undefined || depth > 100) continue

    if (typeof owner.component === "function" && ownerContainsElement(owner, element)) {
      if (depth > bestDepth) {
        bestOwner = owner
        bestDepth = depth
      }
    }

    const owned = owner.owned
    if (owned) {
      const ownedLen = owned.length
      for (let i = 0; i < ownedLen && stackLen < MAX_STACK_SIZE; i++) {
        ownerStack[stackLen] = owned[i]
        depthStack[stackLen] = depth + 1
        stackLen++
      }
    }
    const subRoots = owner.sdtSubRoots
    if (subRoots) {
      const subLen = subRoots.length
      for (let i = 0; i < subLen && stackLen < MAX_STACK_SIZE; i++) {
        ownerStack[stackLen] = subRoots[i]
        depthStack[stackLen] = depth + 1
        stackLen++
      }
    }
  }

  return bestOwner ? { owner: bestOwner, depth: bestDepth } : null
}

function walkComponentChain(
  owner: SolidOwner,
  maxComponents: number,
  mode: SolidDetectionMode
): string[] {
  if (maxComponents <= 0) return []

  const components: string[] = []
  let current: SolidOwner | null | undefined = owner
  const isAllMode = mode === "all"

  let iterations = 50
  while (current && components.length < maxComponents && iterations-- > 0) {
    if (typeof current.component === "function") {
      const name = getNodeName(current)
      if (name && (isAllMode || shouldIncludeComponent(name, mode))) {
        components.push(name)
      }
    }
    current = current.owner
  }

  return components
}

// ─── Component Detection Strategies ─────────────────────────────────────────

function extractComponentFromSourceLoc(element: Element): string | null {
  const loc = element.getAttribute(LOCATION_ATTRIBUTE)
  if (!loc) return null

  const colonIdx = loc.indexOf(":")
  if (colonIdx === -1) return null

  const pathPortion = loc.slice(0, colonIdx)
  const lastSlash = pathPortion.lastIndexOf("/")
  const fileNameStart = lastSlash + 1
  const dotIdx = pathPortion.lastIndexOf(".")

  const name = dotIdx > lastSlash
    ? pathPortion.slice(fileNameStart, dotIdx)
    : pathPortion.slice(fileNameStart)

  if (name.length === 0 || SKIP_FILE_NAMES.has(name)) return null

  return name
}

function collectSourceLocComponents(
  element: Element,
  maxComponents: number,
  mode: SolidDetectionMode
): string[] {
  if (maxComponents <= 0) return []

  const components: string[] = []
  const seen = new Set<string>()
  const isAllMode = mode === "all"

  let current: Element | null = element
  while (current !== null && components.length < maxComponents) {
    const name = extractComponentFromSourceLoc(current)
    if (name !== null && !seen.has(name)) {
      if (isAllMode || shouldIncludeComponent(name, mode)) {
        seen.add(name)
        components.push(name)
      }
    }
    current = current.parentElement
  }

  return components
}

function searchAllRoots(
  element: Element,
  maxComponents: number,
  mode: SolidDetectionMode
): string[] {
  if (knownRoots.size === 0) return []

  for (const root of knownRoots) {
    const result = findDeepestComponentForElement(root, element)
    if (result) {
      return walkComponentChain(result.owner, maxComponents, mode)
    }
  }
  return []
}

function findComponentsOnDemand(
  element: Element,
  maxComponents: number,
  mode: SolidDetectionMode
): string[] {
  const setup = getDevtools()
  if (!setup) return []

  const currentOwner = setup.solid.getOwner()
  if (!currentOwner) return []

  let root: SolidOwner = currentOwner
  while (root.owner) {
    root = root.owner
  }

  const result = findDeepestComponentForElement(root, element)
  if (!result) return []

  return walkComponentChain(result.owner, maxComponents, mode)
}

function buildPathFromComponents(components: string[]): string {
  const len = components.length
  if (len === 0) return ""
  if (len === 1) return `<${components[0]}>`
  if (len === 2) return `<${components[1]}> <${components[0]}>`

  let result = `<${components[len - 1]}>`
  for (let i = len - 2; i >= 0; i--) {
    result += ` <${components[i]}>`
  }
  return result
}

// ─── Public API ─────────────────────────────────────────────────────────────

export function initSolidDetection(): boolean {
  if (isInitialized) return true
  if (!getDevtools()) return false
  isInitialized = true
  updateKnownRoots()
  return true
}

export function isSolidDetectionAvailable(): boolean {
  return getDevtools() !== undefined
}

export function rescanComponents(): void {
  updateKnownRoots()
}

export function clearSolidDetectionCache(): void {
  knownRoots.clear()
  lastRootScan = 0
  componentIncludeCache.clear()
  cachedDevtools = null
  devtoolsChecked = false
}

export function getSolidComponentName(
  element: HTMLElement,
  config?: SolidDetectionConfig
): SolidComponentInfo {
  const mode = config?.mode
  if (mode === "off" || !isSolidDetectionAvailable()) {
    return EMPTY_RESULT
  }

  const maxComponents = config?.maxComponents ?? DEFAULT_MAX_COMPONENTS
  const resolvedMode = mode ?? DEFAULT_MODE

  const sourceLocComponents = collectSourceLocComponents(element, maxComponents, resolvedMode)
  if (sourceLocComponents.length > 0) {
    return { path: buildPathFromComponents(sourceLocComponents), components: sourceLocComponents }
  }

  updateKnownRoots()
  const ownerComponents = searchAllRoots(element, maxComponents, resolvedMode)
  if (ownerComponents.length > 0) {
    return { path: buildPathFromComponents(ownerComponents), components: ownerComponents }
  }

  const contextComponents = findComponentsOnDemand(element, maxComponents, resolvedMode)
  if (contextComponents.length > 0) {
    return { path: buildPathFromComponents(contextComponents), components: contextComponents }
  }

  return EMPTY_RESULT
}

export function isSolidElement(element: HTMLElement): boolean {
  return element.hasAttribute(LOCATION_ATTRIBUTE) ||
    element.hasAttribute("data-hk") ||
    getDevtools() !== undefined
}

export function isSolidDevtoolsAvailable(): boolean {
  return getDevtools() !== undefined
}

export function debugGetRegisteredComponents(): Array<{ name: string; rootCount: number }> {
  return [{ name: "knownRoots", rootCount: knownRoots.size }]
}

export function debugGetComponentForElement(el: Element): { name: string } | null {
  const info = getSolidComponentName(el as HTMLElement)
  return info.components.length > 0 ? { name: info.components[0] } : null
}
