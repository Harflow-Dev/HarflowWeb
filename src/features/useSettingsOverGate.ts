import { useState } from 'react'
import type { AppPresenter, AppScreenState } from '../presentation'
import {
  settingsOverRuntimeGateView,
  type SettingsOverRuntimeGateView,
} from '../presentation/settingsOverRuntimeGate'
import { useSettingsOverlayFocus } from './useSettingsOverlayFocus'

export type SettingsOverGateChrome = {
  /** While Settings is over a gate, any sidebar row only closes it. */
  readonly dismissOverlay: () => boolean
  /** Store gate button / attention: open General over the gate, focus it. */
  readonly openSettingsFromGate: () => void
  /**
   * Settings over a runtime gate (Design `461e10c`): non-null while a
   * runtime gate with an approved Settings row shows.
   */
  readonly runtimeView: SettingsOverRuntimeGateView | null
  /** Bumped by the way back, so the gate heading takes focus. */
  readonly gateFocusNonce: number
  /** "Back to runtime setup" / Open setup: close Settings, focus the gate. */
  readonly backToRuntimeSetup: () => void
}

/** Feature-side wiring of Settings over the store gate or a runtime gate. */
export function useSettingsOverGate(
  presenter: AppPresenter,
  state: AppScreenState,
  runtimeGateShowing: boolean,
): SettingsOverGateChrome {
  const [settingsFocusNonce, setSettingsFocusNonce] = useState(0)
  const [gateFocusNonce, setGateFocusNonce] = useState(0)
  useSettingsOverlayFocus(settingsFocusNonce)
  return {
    dismissOverlay: () => {
      if (!state.settingsOverGate) return false
      presenter.closeSettingsOverGate()
      return true
    },
    openSettingsFromGate: () => {
      presenter.openSettingsOverGate('general')
      setSettingsFocusNonce((n) => n + 1)
    },
    runtimeView: runtimeGateShowing
      ? settingsOverRuntimeGateView(state.runtimeGate)
      : null,
    gateFocusNonce,
    backToRuntimeSetup: () => {
      presenter.closeSettingsOverGate()
      setGateFocusNonce((n) => n + 1)
    },
  }
}
