import { useEffect } from 'react'
import { SETTINGS_TITLE_ID } from '../components/SettingsPage'

/**
 * Move focus to the Settings page title after Settings opens over the store
 * gate from the gate button or the attention item (the control that had focus
 * is gone). Each nonce bump focuses once; a nonce of 0 does nothing.
 */
export function useSettingsOverlayFocus(nonce: number): void {
  useEffect(() => {
    if (nonce === 0) return
    queueMicrotask(() => {
      document.getElementById(SETTINGS_TITLE_ID)?.focus()
    })
  }, [nonce])
}
