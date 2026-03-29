import { TEXT_TAG_NAMES } from "../../utils/element-identification"

/** Derived from canonical TEXT_TAG_NAMES — uppercase for tagName comparison */
export const TEXT_TAGS = new Set(TEXT_TAG_NAMES.map(t => t.toUpperCase()))

export const MEANINGFUL_TAGS = new Set([
  "BUTTON",
  "A",
  "INPUT",
  "IMG",
  "P",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "LI",
  "LABEL",
  "TD",
  "TH",
  "SECTION",
  "ARTICLE",
  "ASIDE",
  "NAV",
])

export const PRESERVE_PARENT_SELECTION_TAGS = new Set([
  "TD",
  "TH",
  "BUTTON",
  "A",
  "LABEL",
  "LI",
  "P",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
])

export const MULTI_SELECT_SELECTOR =
  "button, a, input, img, p, h1, h2, h3, h4, h5, h6, li, label, td, th, section, article, aside, nav, div, span"

export const DRAG_THRESHOLD = 8
export const ELEMENT_UPDATE_THROTTLE = 50
export const TOOLBAR_DRAG_THRESHOLD = 5

export const CURSOR_STYLES = `
  body * { cursor: crosshair !important; }
  body p, body span, body h1, body h2, body h3, body h4, body h5, body h6,
  body li, body td, body th, body label, body blockquote, body figcaption,
  body caption, body legend, body dt, body dd, body pre, body code,
  body em, body strong, body b, body i, body u, body s, body a,
  body time, body address, body cite, body q, body abbr, body dfn,
  body mark, body small, body sub, body sup, body [contenteditable],
  body p *, body span *, body h1 *, body h2 *, body h3 *, body h4 *,
  body h5 *, body h6 *, body li *, body a *, body label *, body pre *,
  body code *, body blockquote *, body [contenteditable] * { cursor: text !important; }
  [data-agentation-toolbar], [data-agentation-toolbar] * { cursor: default !important; }
  [data-agentation-marker], [data-agentation-marker] * { cursor: pointer !important; }
`
