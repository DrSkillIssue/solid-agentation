const FREEZE_STYLE_ID = "feedback-freeze-styles"
const FREEZE_POINTER_STYLE_ID = "feedback-freeze-pointer-styles"

export function freezeAnimations(): void {
  const style = document.createElement("style")
  style.id = FREEZE_STYLE_ID
  style.textContent = `
    *:not([data-agentation-toolbar]):not([data-agentation-toolbar] *):not([data-agentation-popup]):not([data-agentation-popup] *):not([data-agentation-marker]):not([data-agentation-marker] *),
    *:not([data-agentation-toolbar]):not([data-agentation-toolbar] *):not([data-agentation-popup]):not([data-agentation-popup] *):not([data-agentation-marker]):not([data-agentation-marker] *)::before,
    *:not([data-agentation-toolbar]):not([data-agentation-toolbar] *):not([data-agentation-popup]):not([data-agentation-popup] *):not([data-agentation-marker]):not([data-agentation-marker] *)::after {
      animation-play-state: paused !important;
      transition: none !important;
    }
  `
  document.head.appendChild(style)

  document.querySelectorAll("video").forEach((video) => {
    if (!video.paused) {
      video.dataset.wasPaused = "false"
      video.pause()
    }
  })
}

export function deepFreeze(): void {
  freezeAnimations()

  const pointerStyle = document.createElement("style")
  pointerStyle.id = FREEZE_POINTER_STYLE_ID
  pointerStyle.textContent = `
    *:not([data-agentation-toolbar]):not([data-agentation-toolbar] *):not([data-agentation-toolbar-root]):not([data-agentation-popup]):not([data-agentation-popup] *):not([data-agentation-marker]):not([data-agentation-marker] *):not([data-agentation-overlay]):not([data-agentation-overlay] *) {
      pointer-events: none !important;
      user-select: none !important;
    }
  `
  document.head.appendChild(pointerStyle)
}

export function deepUnfreeze(): void {
  unfreezeAnimations()

  const pointerStyle = document.getElementById(FREEZE_POINTER_STYLE_ID)
  if (pointerStyle) pointerStyle.remove()
}

export function unfreezeAnimations(): void {
  const style = document.getElementById(FREEZE_STYLE_ID)
  if (style) style.remove()

  document.querySelectorAll("video").forEach((video) => {
    if (video.dataset.wasPaused === "false") {
      video.play()
      video.removeAttribute("data-was-paused")
    }
  })
}
