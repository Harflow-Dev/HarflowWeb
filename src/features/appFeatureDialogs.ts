import {
  cancelAllDialogOpen,
  pendingStopDialogOpen,
  taskDialogView,
  type AppScreenState,
} from '../presentation'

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
  return false
}
