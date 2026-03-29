import { createSignal, createEffect, createMemo, on, onCleanup, type Accessor } from "solid-js"
import { DEFAULT_SETTINGS, OUTPUT_DETAIL_OPTIONS, SOLID_MODE_OPTIONS, type ToolbarSettings } from "../../../types"
import type { SettingsStore } from "../types"

export function createSettingsStore(mounted: Accessor<boolean>): SettingsStore {
  const [settings, setSettings] = createSignal<ToolbarSettings>(DEFAULT_SETTINGS)
  const [isDarkMode, setIsDarkMode] = createSignal(true)
  const [showSettings, setShowSettings] = createSignal(false)
  const [showSettingsVisible, setShowSettingsVisible] = createSignal(false)

  createEffect(
    on(showSettings, (visible) => {
      if (visible) {
        setShowSettingsVisible(true)
      } else {
        const timer = setTimeout(() => setShowSettingsVisible(false), 0)
        onCleanup(() => clearTimeout(timer))
      }
    })
  )

  createEffect(
    on(settings, (s) => {
      if (mounted()) {
        localStorage.setItem("feedback-toolbar-settings", JSON.stringify(s))
      }
    }, { defer: true })
  )

  createEffect(
    on(isDarkMode, (dark) => {
      if (mounted()) {
        localStorage.setItem("feedback-toolbar-theme", dark ? "dark" : "light")
      }
    }, { defer: true })
  )

  function loadStored() {
    try {
      const storedSettings = localStorage.getItem("feedback-toolbar-settings")
      if (storedSettings) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(storedSettings) })
      }
    } catch {
      // Ignore parsing errors
    }

    try {
      const savedTheme = localStorage.getItem("feedback-toolbar-theme")
      if (savedTheme !== null) {
        setIsDarkMode(savedTheme === "dark")
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  const themeAttr = createMemo(() => isDarkMode() ? "dark" : "light")
  const annotationColor = createMemo(() => settings().annotationColor)
  const colorVariants = createMemo(() => {
    const c = settings().annotationColor
    return { border80: `${c}80`, bg0A: `${c}0A`, border99: `${c}99`, bg0D: `${c}0D` }
  })
  const colorBorder80 = createMemo(() => colorVariants().border80)
  const colorBg0A = createMemo(() => colorVariants().bg0A)
  const colorBorder99 = createMemo(() => colorVariants().border99)
  const colorBg0D = createMemo(() => colorVariants().bg0D)

  const outputDetailLabel = createMemo(() =>
    OUTPUT_DETAIL_OPTIONS.find((opt) => opt.value === settings().outputDetail)?.label
  )
  const solidModeLabel = createMemo(() =>
    SOLID_MODE_OPTIONS.find((opt) => opt.value === settings().solidComponentMode)?.label
  )
  const currentOutputDetail = createMemo(() => settings().outputDetail)
  const currentSolidMode = createMemo(() => settings().solidComponentMode)

  return {
    settings,
    setSettings,
    isDarkMode,
    setIsDarkMode,
    showSettings,
    setShowSettings,
    showSettingsVisible,
    themeAttr,
    annotationColor,
    colorBorder80,
    colorBg0A,
    colorBorder99,
    colorBg0D,
    outputDetailLabel,
    solidModeLabel,
    currentOutputDetail,
    currentSolidMode,
    loadStored,
  }
}
