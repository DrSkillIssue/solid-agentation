import { Show, type Accessor, type JSX, type Setter } from "solid-js"
import type { ToolbarSettings } from "../../types"
import {
  IconCopyAnimated,
  IconEyeAnimated,
  IconGear,
  IconListSparkle,
  IconPausePlayAnimated,
  IconTrashAlt,
  IconXmarkLarge,
} from "../icons"
import { SettingsPanel } from "./settings-panel"

type ToolbarShellProps = {
  toolbarPosition: Accessor<{ x: number; y: number } | null>
  isActive: Accessor<boolean>
  showEntranceAnimation: Accessor<boolean>
  isDraggingToolbar: Accessor<boolean>
  dragRotation: Accessor<number>
  themeAttr: Accessor<string>
  hasAnnotations: Accessor<boolean>
  annotationsCount: Accessor<number>
  annotationColor: Accessor<string>
  isFrozen: Accessor<boolean>
  showMarkers: Accessor<boolean>
  copied: Accessor<boolean>
  showSettingsVisible: Accessor<boolean>
  showSettings: Accessor<boolean>
  isDarkMode: Accessor<boolean>
  settings: Accessor<ToolbarSettings>
  outputDetailLabel: Accessor<string | undefined>
  solidModeLabel: Accessor<string | undefined>
  currentOutputDetail: Accessor<ToolbarSettings["outputDetail"]>
  currentSolidMode: Accessor<ToolbarSettings["solidComponentMode"]>
  setSettings: Setter<ToolbarSettings>
  onContainerClick: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onToolbarMouseDown: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onToggleFreeze: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  onToggleFreezeDown: JSX.EventHandlerUnion<HTMLButtonElement, PointerEvent>
  onToggleMarkers: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  onCopyOutput: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  onClearAll: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  onToggleSettings: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  onDeactivate: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
  onSettingsClick: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>
  onToggleDarkMode: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>
}

export function ToolbarShell(props: ToolbarShellProps) {
  return (
    <div
      data-agentation-toolbar
      data-agentation-toolbar-root
      style={(() => {
        const pos = props.toolbarPosition()
        return pos
          ? {
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              right: "auto",
              bottom: "auto",
            }
          : undefined
      })()}
    >
      <div
        data-agentation-container
        data-theme={props.themeAttr()}
        data-expanded={props.isActive()}
        data-entrance={props.showEntranceAnimation() || undefined}
        data-dragging={props.isDraggingToolbar() || undefined}
        onClick={!props.isActive() ? props.onContainerClick : undefined}
        onMouseDown={props.onToolbarMouseDown}
        role={!props.isActive() ? "button" : undefined}
        tabIndex={!props.isActive() ? 0 : -1}
        title={!props.isActive() ? "Start feedback mode" : undefined}
        style={
          props.isDraggingToolbar()
            ? {
                transform: `scale(1.05) rotate(${props.dragRotation()}deg)`,
                cursor: "grabbing",
              }
            : undefined
        }
      >
        <div data-agentation-toggle data-visible={!props.isActive()}>
          <IconListSparkle size={24} width={24} height={24} />
          <Show when={props.hasAnnotations()}>
            <span
              data-agentation-badge
              data-fade-out={props.isActive() || undefined}
              data-entrance={props.showEntranceAnimation() || undefined}
              style={{ "background-color": props.annotationColor() }}
            >
              {props.annotationsCount()}
            </span>
          </Show>
        </div>

        <div data-agentation-controls data-visible={props.isActive()}>
          <button
            data-agentation-button
            data-theme={props.themeAttr()}
            onClick={props.onToggleFreeze}
            onPointerDown={props.onToggleFreezeDown}
            title={props.isFrozen() ? "Unfreeze page (F4)" : "Freeze page for annotation (F4)"}
            data-active={props.isFrozen() || undefined}
          >
            <IconPausePlayAnimated size={24} width={24} height={24} isPaused={props.isFrozen()} />
          </button>

          <button
            data-agentation-button
            data-theme={props.themeAttr()}
            onClick={props.onToggleMarkers}
            disabled={!props.hasAnnotations()}
            title={props.showMarkers() ? "Hide markers" : "Show markers"}
          >
            <IconEyeAnimated size={24} width={24} height={24} isOpen={props.showMarkers()} />
          </button>

          <button
            data-agentation-button
            data-theme={props.themeAttr()}
            onClick={props.onCopyOutput}
            disabled={!props.hasAnnotations()}
            title="Copy feedback"
            data-active={props.copied() || undefined}
          >
            <IconCopyAnimated size={24} width={24} height={24} copied={props.copied()} />
          </button>

          <button
            data-agentation-button
            data-theme={props.themeAttr()}
            onClick={props.onClearAll}
            disabled={!props.hasAnnotations()}
            title="Clear all"
            data-danger="true"
          >
            <IconTrashAlt size={24} width={24} height={24} />
          </button>

          <button
            data-agentation-button
            data-theme={props.themeAttr()}
            onClick={props.onToggleSettings}
            title="Settings"
          >
            <IconGear size={24} width={24} height={24} />
          </button>

          <div data-agentation-divider data-theme={props.themeAttr()} />

          <button
            data-agentation-button
            data-agentation-exit-button
            data-theme={props.themeAttr()}
            onClick={props.onDeactivate}
            title="Exit feedback mode"
          >
            <IconXmarkLarge size={24} width={24} height={24} />
          </button>
        </div>

        <Show when={props.showSettingsVisible()}>
          <SettingsPanel
            toolbarPosition={props.toolbarPosition}
            showSettings={props.showSettings}
            themeAttr={props.themeAttr}
            annotationColor={props.annotationColor}
            isDarkMode={props.isDarkMode}
            settings={props.settings}
            outputDetailLabel={props.outputDetailLabel}
            solidModeLabel={props.solidModeLabel}
            currentOutputDetail={props.currentOutputDetail}
            currentSolidMode={props.currentSolidMode}
            setSettings={props.setSettings}
            onSettingsClick={props.onSettingsClick}
            onToggleDarkMode={props.onToggleDarkMode}
          />
        </Show>
      </div>
    </div>
  )
}
