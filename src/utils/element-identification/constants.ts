export const RGB_REGEX = /^rgba?\(\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*[\d.]+)?\s*\)$/
export const WHITESPACE_REGEX = /\s+/
export const SHORT_ALPHA_REGEX = /^[a-z]{1,2}$/
export const HASH_SUFFIX_REGEX = /[A-Z0-9]{5,}/
export const UNDERSCORE_HASH_SUFFIX_REGEX = /[_][a-zA-Z0-9]{5,}.*$/
export const MODULE_CLASS_REGEX = /^([a-zA-Z][a-zA-Z0-9_-]*?)(?:_[a-zA-Z0-9]{5,})?$/
export const CLASS_WORD_SPLIT_REGEX = /[\s_-]+/

export const DEFAULT_STYLE_VALUES = new Set([
  "none",
  "normal",
  "auto",
  "0px",
  "rgba(0, 0, 0, 0)",
  "transparent",
  "static",
  "visible",
  "1",
  "matrix(1, 0, 0, 1, 0, 0)",
])

export const SVG_MEANINGFUL_NONE_PROPS = new Set(["fill", "stroke"])
export const TEXT_TAG_NAMES = [
  "p", "span", "h1", "h2", "h3", "h4", "h5", "h6",
  "label", "li", "td", "th", "blockquote", "figcaption",
  "caption", "legend", "dt", "dd", "pre", "code",
  "em", "strong", "b", "i", "u", "s", "a",
  "time", "address", "cite", "q", "abbr", "dfn",
  "mark", "small", "sub", "sup",
] as const

export const TEXT_ELEMENTS = new Set<string>(TEXT_TAG_NAMES)
export const FORM_INPUT_ELEMENTS = new Set(["input", "textarea", "select"])
export const MEDIA_ELEMENTS = new Set(["img", "video", "canvas", "svg"])
export const CONTAINER_ELEMENTS = new Set([
  "div",
  "section",
  "article",
  "nav",
  "header",
  "footer",
  "aside",
  "main",
  "ul",
  "ol",
  "form",
  "fieldset",
])

/** Each tuple: [camelCase display name, kebab-case CSS property name] */
export const FORENSIC_PROPERTY_PAIRS: readonly (readonly [string, string])[] = [
  ["color", "color"],
  ["backgroundColor", "background-color"],
  ["borderColor", "border-color"],
  ["fontSize", "font-size"],
  ["fontWeight", "font-weight"],
  ["fontFamily", "font-family"],
  ["lineHeight", "line-height"],
  ["letterSpacing", "letter-spacing"],
  ["textAlign", "text-align"],
  ["width", "width"],
  ["height", "height"],
  ["padding", "padding"],
  ["margin", "margin"],
  ["border", "border"],
  ["borderRadius", "border-radius"],
  ["display", "display"],
  ["position", "position"],
  ["top", "top"],
  ["right", "right"],
  ["bottom", "bottom"],
  ["left", "left"],
  ["zIndex", "z-index"],
  ["flexDirection", "flex-direction"],
  ["justifyContent", "justify-content"],
  ["alignItems", "align-items"],
  ["gap", "gap"],
  ["opacity", "opacity"],
  ["visibility", "visibility"],
  ["overflow", "overflow"],
  ["boxShadow", "box-shadow"],
  ["transform", "transform"],
]

/** Each tuple: [camelCase key for result Map, kebab-case for getPropertyValue] */
export const STYLE_PROPS_TEXT: readonly (readonly [string, string])[] = [
  ["color", "color"],
  ["fontSize", "font-size"],
  ["fontWeight", "font-weight"],
  ["fontFamily", "font-family"],
  ["lineHeight", "line-height"],
]

export const STYLE_PROPS_BUTTON: readonly (readonly [string, string])[] = [
  ["backgroundColor", "background-color"],
  ["color", "color"],
  ["width", "width"],
  ["height", "height"],
  ["padding", "padding"],
  ["margin", "margin"],
  ["border", "border"],
  ["borderRadius", "border-radius"],
  ["fontSize", "font-size"],
  ["fontWeight", "font-weight"],
  ["lineHeight", "line-height"],
  ["boxShadow", "box-shadow"],
  ["opacity", "opacity"],
  ["cursor", "cursor"],
]

export const STYLE_PROPS_MEDIA: readonly (readonly [string, string])[] = [
  ["width", "width"],
  ["height", "height"],
  ["objectFit", "object-fit"],
  ["borderRadius", "border-radius"],
  ["fill", "fill"],
  ["stroke", "stroke"],
  ["strokeWidth", "stroke-width"],
  ["color", "color"],
  ["opacity", "opacity"],
  ["filter", "filter"],
  ["transform", "transform"],
]

export const STYLE_PROPS_CONTAINER: readonly (readonly [string, string])[] = [
  ["display", "display"],
  ["width", "width"],
  ["height", "height"],
  ["maxWidth", "max-width"],
  ["maxHeight", "max-height"],
  ["minWidth", "min-width"],
  ["minHeight", "min-height"],
  ["padding", "padding"],
  ["margin", "margin"],
  ["gap", "gap"],
  ["overflow", "overflow"],
  ["overflowX", "overflow-x"],
  ["overflowY", "overflow-y"],
  ["backgroundColor", "background-color"],
  ["border", "border"],
  ["borderRadius", "border-radius"],
  ["alignItems", "align-items"],
  ["justifyContent", "justify-content"],
  ["gridTemplateColumns", "grid-template-columns"],
  ["gridTemplateRows", "grid-template-rows"],
  ["flexDirection", "flex-direction"],
  ["flexWrap", "flex-wrap"],
]

export const STYLE_PROPS_DEFAULT: readonly (readonly [string, string])[] = [
  ["color", "color"],
  ["fontSize", "font-size"],
  ["margin", "margin"],
  ["padding", "padding"],
  ["backgroundColor", "background-color"],
]

export const COLOR_PROPERTIES = new Set([
  "color",
  "backgroundColor",
  "borderColor",
  "fill",
  "stroke",
])

export const SVG_SHAPE_SELECTOR = "path, rect, circle, ellipse, polygon, polyline, line"
export const FOCUSABLE_TAGS = new Set(["a", "button", "input", "select", "textarea"])