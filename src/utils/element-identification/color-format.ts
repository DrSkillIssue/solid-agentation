import { RGB_REGEX } from "./constants"

const RGB_GLOBAL_REGEX = /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\s*\)/g
const HEX_TABLE: string[] = []

for (let i = 0; i < 256; i++) {
  HEX_TABLE[i] = i.toString(16).padStart(2, "0")
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + HEX_TABLE[r] + HEX_TABLE[g] + HEX_TABLE[b]
}

export function formatColorValue(value: string): string {
  if (value.charCodeAt(0) !== 114 /* 'r' */) return value
  const match = RGB_REGEX.exec(value)
  if (!match) return value
  return `${value} ${rgbToHex(parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10))}`
}

export function formatAllColorValues(value: string): string {
  return value.replace(RGB_GLOBAL_REGEX, (match, r, g, b) =>
    `${match} ${rgbToHex(parseInt(r, 10), parseInt(g, 10), parseInt(b, 10))}`
  )
}
