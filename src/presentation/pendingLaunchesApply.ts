import type {
  PendingLaunchCapabilityLoad,
  PendingLaunchId,
  PendingLaunchInventoryLoad,
  PendingLaunchStatusLoad,
} from '../model'
import { pendingStopDialogOpen } from './pendingLaunchesChrome'
import type { PendingLaunchesScreenState } from './pendingLaunchesState'

export function applyPendingCapability(
  state: PendingLaunchesScreenState,
  load: PendingLaunchCapabilityLoad,
): PendingLaunchesScreenState {
  return { ...state, capability: load }
}

export function applyPendingInventory(
  state: PendingLaunchesScreenState,
  load: PendingLaunchInventoryLoad,
): PendingLaunchesScreenState {
  return { ...state, inventory: load }
}

export function applyPendingStatus(
  state: PendingLaunchesScreenState,
  id: PendingLaunchId,
  load: PendingLaunchStatusLoad,
): PendingLaunchesScreenState {
  const status: PendingLaunchStatusLoad =
    load.kind === 'ready' && load.status.launchId !== id
      ? { kind: 'unavailable' }
      : load
  const next = { ...state, status }
  return next.stopConfirm && !pendingStopDialogOpen(next)
    ? { ...next, stopConfirm: false }
    : next
}
