import {
  cancelAllDialogOpen,
  pendingStopDialogOpen,
  taskDialogView,
  type AppScreenState,
} from '../presentation'
import type { HarnessesDialog } from '../presentation/harnessesState'

/** Harness confirmation over Settings → Harnesses, or null. */
export function harnessDialogView(state: AppScreenState): HarnessesDialog | null {
  if (state.route !== 'settings' && !state.settingsOverGate) return null
  if (state.settingsSection !== 'harnesses') return null
  return state.harnesses.dialog
}

/** True when a route dialog covers the shell (never under a gate). */
export function appFeatureDialogOpen(
  state: AppScreenState,
  gateShowing: boolean,
): boolean {
  if (gateShowing) return false
  if (state.route === 'parallel-group' && cancelAllDialogOpen(state.parallelGroup)) {
    return true
  }
  if (
    state.route === 'pending-launches' &&
    pendingStopDialogOpen(state.pendingLaunches)
  ) {
    return true
  }
  if (state.route === 'task' && taskDialogView(state.task) !== null) {
    return true
  }
  if (harnessDialogView(state) !== null) return true
  return false
}
