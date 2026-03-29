import { Index, Show, type Accessor, type JSX, type Setter } from "solid-js"
import {
  COLOR_OPTIONS,
  OUTPUT_DETAIL_OPTIONS,
  SOLID_MODE_OPTIONS,
  type ToolbarSettings,
} from "../../types"
import { VERSION } from "../../version"
import {
  IconCheckSmallAnimated,
  IconHelp,
  IconMoon,
  IconSun,
} from "../icons"

type SettingsPanelProps = {
  toolbarPosition: Accessor<{ x: number; y: number } | null>
  showSettings: Accessor<boolean>
  themeAttr: Accessor<string>
  annotationColor: Accessor<string>
  isDarkMode: Accessor<boolean>
  settings: Accessor<ToolbarSettings>
  outputDetailLabel: Accessor<string | undefined>
  solidModeLabel: Accessor<string | undefined>
  currentOutputDetail: Accessor<ToolbarSettings["outputDetail"]>
  currentSolidMode: Accessor<ToolbarSettings["solidComponentMode"]>
  setSettings: Setter<ToolbarSettings>
  onSettingsClick: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onToggleDarkMode: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
}

export function SettingsPanel(props: SettingsPanelProps) {
  return (
    <div
      data-agentation-settings
      data-theme={props.themeAttr()}
      data-animate={props.showSettings() ? "enter" : "exit"}
      onClick={props.onSettingsClick}
      style={(() => {
        const pos = props.toolbarPosition()
        return pos && pos.y < 230
          ? { "min-height": "2.75rem", bottom: "auto", top: "calc(100% + 0.5rem)" }
          : { "min-height": "2.75rem" }
      })()}
    >
      <div data-agentation-settings-header>
        <span data-agentation-settings-brand>
          <span
            data-agentation-settings-slash
            style={{
              color: props.annotationColor(),
              transition: "color 0.2s ease",
            }}
          >
            /
          </span>
          agentation-solidjs
        </span>
        <span data-agentation-settings-version>v{VERSION}</span>
        <button
          data-agentation-theme-toggle
          onClick={props.onToggleDarkMode}
          title={props.isDarkMode() ? "Switch to light mode" : "Switch to dark mode"}
        >
          <Show when={props.isDarkMode()} fallback={<IconMoon size={14} width={14} height={14} />}>
            <IconSun size={14} width={14} height={14} />
          </Show>
        </button>
      </div>

      <div data-agentation-settings-section>
        <div data-agentation-settings-row>
          <div data-agentation-settings-label>
            Output Detail
            <span
              data-agentation-help-icon
              data-tooltip="Controls how much detail is included in the copied output"
            >
              <IconHelp size={20} width={20} height={20} />
            </span>
          </div>
          <button
            data-agentation-cycle-button
            onClick={() => {
              const currentIndex = OUTPUT_DETAIL_OPTIONS.findIndex(
                (opt) => opt.value === props.currentOutputDetail()
              )
              const nextIndex = (currentIndex + 1) % OUTPUT_DETAIL_OPTIONS.length
              props.setSettings((s) => ({
                ...s,
                outputDetail: OUTPUT_DETAIL_OPTIONS[nextIndex].value,
              }))
            }}
          >
            <span data-agentation-cycle-text>{props.outputDetailLabel()}</span>
            <span data-agentation-cycle-dots style={{ "min-height": "2.75rem" }}>
              <Index each={OUTPUT_DETAIL_OPTIONS}>
                {(option) => (
                  <span
                    data-agentation-cycle-dot
                    data-active={props.currentOutputDetail() === option().value || undefined}
                  />
                )}
              </Index>
            </span>
          </button>
        </div>
      </div>

      <div data-agentation-settings-section>
        <div data-agentation-settings-label>Component Detection</div>
        <div data-agentation-settings-control style={{ "min-height": "2.75rem" }}>
          <button
            data-agentation-cycle-button
            onClick={() => {
              const currentIndex = SOLID_MODE_OPTIONS.findIndex(
                (opt) => opt.value === props.currentSolidMode()
              )
              const nextIndex = (currentIndex + 1) % SOLID_MODE_OPTIONS.length
              props.setSettings((s) => ({
                ...s,
                solidComponentMode: SOLID_MODE_OPTIONS[nextIndex].value,
              }))
            }}
          >
            <span data-agentation-cycle-text>{props.solidModeLabel()}</span>
            <span data-agentation-cycle-dots style={{ "min-height": "2.75rem" }}>
              <Index each={SOLID_MODE_OPTIONS}>
                {(option) => (
                  <span
                    data-agentation-cycle-dot
                    data-active={props.currentSolidMode() === option().value || undefined}
                  />
                )}
              </Index>
            </span>
          </button>
        </div>
      </div>

      <div data-agentation-settings-section>
        <div data-agentation-settings-label data-agentation-settings-label-marker>
          Marker Colour
        </div>
        <div data-agentation-color-options style={{ "min-height": "2.75rem" }}>
          <Index each={COLOR_OPTIONS}>
            {(color) => (
              <div
                data-agentation-color-ring
                style={{
                  "border-color":
                    props.annotationColor() === color().value ? color().value : "transparent",
                }}
              >
                <div
                  data-agentation-color-option
                  data-selected={props.annotationColor() === color().value || undefined}
                  style={{ "background-color": color().value }}
                  title={color().label}
                  onClick={() =>
                    props.setSettings((s) => ({ ...s, annotationColor: color().value }))
                  }
                />
              </div>
            )}
          </Index>
        </div>
      </div>

      <div data-agentation-settings-section>
        <label data-agentation-settings-toggle>
          <input
            type="checkbox"
            id="autoClearAfterCopy"
            checked={props.settings().autoClearAfterCopy}
            onChange={(e) =>
              props.setSettings((s) => ({ ...s, autoClearAfterCopy: e.target.checked }))
            }
          />
          <span
            data-agentation-checkbox
            data-checked={props.settings().autoClearAfterCopy || undefined}
          >
            <Show when={props.settings().autoClearAfterCopy}>
              <IconCheckSmallAnimated size={14} width={14} height={14} />
            </Show>
          </span>
          <span data-agentation-toggle-label>
            Clear after output
            <span
              data-agentation-help-icon
              data-tooltip="Automatically clear annotations after copying"
            >
              <IconHelp size={20} width={20} height={20} />
            </span>
          </span>
        </label>
        <label data-agentation-settings-toggle>
          <input
            type="checkbox"
            id="blockInteractions"
            checked={props.settings().blockInteractions}
            onChange={(e) =>
              props.setSettings((s) => ({ ...s, blockInteractions: e.target.checked }))
            }
          />
          <span
            data-agentation-checkbox
            data-checked={props.settings().blockInteractions || undefined}
          >
            <Show when={props.settings().blockInteractions}>
              <IconCheckSmallAnimated size={14} width={14} height={14} />
            </Show>
          </span>
          <span data-agentation-toggle-label>Block page interactions</span>
        </label>
      </div>
    </div>
  )
}
