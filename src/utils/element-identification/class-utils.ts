import {
  CLASS_WORD_SPLIT_REGEX,
  HASH_SUFFIX_REGEX,
  SHORT_ALPHA_REGEX,
  UNDERSCORE_HASH_SUFFIX_REGEX,
} from "./constants"

export function isMeaningfulClass(cls: string): boolean {
  return cls.length > 2 && !SHORT_ALPHA_REGEX.test(cls)
}

export function extractMeaningfulClass(className: string): string | undefined {
  let start = 0
  const len = className.length

  while (start < len) {
    while (start < len && className.charCodeAt(start) <= 32) start++
    if (start >= len) break

    let end = start
    while (end < len && className.charCodeAt(end) > 32) end++

    const cls = className.slice(start, end)
    start = end

    UNDERSCORE_HASH_SUFFIX_REGEX.lastIndex = 0
    const cleaned = cls.replace(UNDERSCORE_HASH_SUFFIX_REGEX, "")
    if (isMeaningfulClass(cleaned)) {
      return cleaned
    }
  }
  return undefined
}

export function extractClassWords(className: string, maxWords: number): string[] {
  const result: string[] = []
  const parts = className.split(CLASS_WORD_SPLIT_REGEX)
  for (let i = 0; i < parts.length && result.length < maxWords; i++) {
    const cleaned = parts[i].replace(HASH_SUFFIX_REGEX, "")
    if (isMeaningfulClass(cleaned)) {
      result.push(cleaned)
    }
  }
  return result
}
