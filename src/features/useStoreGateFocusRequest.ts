import { useState } from 'react'

/**
 * One-shot request to focus the gate title when the Settings overlay closes
 * back onto the store gate. `consume` clears it once the gate has focused, so
 * a later remount of the gate never steals focus. Adjusted during render from
 * the previous overlay value (no effect).
 */
export function useStoreGateFocusRequest(
  storeGateShowing: boolean,
  settingsOverGate: boolean,
): { readonly pending: boolean; readonly consume: () => void } {
  const [pending, setPending] = useState(false)
  const [wasOver, setWasOver] = useState(settingsOverGate)
  if (wasOver !== settingsOverGate) {
    setWasOver(settingsOverGate)
    if (wasOver && storeGateShowing) setPending(true)
  }
  return { pending, consume: () => setPending(false) }
}
