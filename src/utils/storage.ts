import type { Annotation } from "../types"

const STORAGE_PREFIX = "feedback-annotations-"
const DEFAULT_RETENTION_DAYS = 7
const RETENTION_MS = DEFAULT_RETENTION_DAYS * 24 * 60 * 60 * 1000
const IS_BROWSER = typeof window !== "undefined"
const storageKeyCache = new Map<string, string>()
const CACHE_MAX_SIZE = 100

function getStorageKeyInternal(pathname: string): string {
  let key = storageKeyCache.get(pathname)
  if (key === undefined) {
    key = STORAGE_PREFIX + pathname
    if (storageKeyCache.size >= CACHE_MAX_SIZE) {
      storageKeyCache.clear()
    }
    storageKeyCache.set(pathname, key)
  }
  return key
}

export function getStorageKey(pathname: string): string {
  return getStorageKeyInternal(pathname)
}

export function loadAnnotations<T extends { timestamp?: number } = Annotation>(pathname: string): T[] {
  if (!IS_BROWSER) return []

  try {
    const stored = localStorage.getItem(getStorageKeyInternal(pathname))
    if (!stored) return []

    const data: T[] = JSON.parse(stored)
    const cutoff = Date.now() - RETENTION_MS

    const result = Array.from<T>({ length: data.length })
    let count = 0
    for (let i = 0; i < data.length; i++) {
      const item = data[i]
      if (!item.timestamp || item.timestamp > cutoff) {
        result[count++] = item
      }
    }
    result.length = count
    return result
  } catch {
    return []
  }
}

export function saveAnnotations<T = Annotation>(pathname: string, annotations: T[]): void {
  if (!IS_BROWSER) return

  try {
    localStorage.setItem(getStorageKeyInternal(pathname), JSON.stringify(annotations))
  } catch {
    // localStorage might be full or disabled
  }
}

export function clearAnnotations(pathname: string): void {
  if (!IS_BROWSER) return

  try {
    localStorage.removeItem(getStorageKeyInternal(pathname))
  } catch {
    // ignore
  }
}
