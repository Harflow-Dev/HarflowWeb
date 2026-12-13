import type { AppRoute, SettingsSection } from './appState'

export type SettingsOverGateHost = {
  getRoute(): AppRoute
  setRouteDirect(route: AppRoute): void
  getRouteBeforeSettings(): AppRoute
  getSettingsOverGate(): boolean
  setSettingsOverGate(value: boolean): void
  setSettingsSection(section: SettingsSection): void
  getHeldTaskId(): import('../model').TaskId | null
  getIncomingTaskLinkId(): import('../model').TaskId | null
  /** Ordinary navigate to Settings (closes overlay by converting). */
  navigateToSettings(): void
  emit(): void
}

/** Edge handlers run inside an emit pass and never emit themselves. */
export type SettingsOverGateEdgeHost = Omit<SettingsOverGateHost, 'emit'>

export function settingsOverGateHostFrom(fields: {
  getRoute(): AppRoute
  setRouteDirect(route: AppRoute): void
  getRouteBeforeSettings(): AppRoute
  getSettingsOverGate(): boolean
  setSettingsOverGate(value: boolean): void
  setSettingsSection(section: SettingsSection): void
  getHeldTaskId(): import('../model').TaskId | null
  getIncomingTaskLinkId(): import('../model').TaskId | null
  navigateToSettings(): void
  emit(): void
}): SettingsOverGateHost {
  return fields
}

/**
 * Open Settings over a gate (the store gate, or a runtime gate with an
 * approved Settings row) without changing the underlying route.
 * `section` 'general' for gate button / attention; omit for gear / rail.
 */
export function openSettingsOverGate(
  host: SettingsOverGateHost,
  section?: SettingsSection,
): void {
  if (section !== undefined) host.setSettingsSection(section)
  if (host.getSettingsOverGate()) {
    host.emit()
    return
  }
  host.setSettingsOverGate(true)
  host.emit()
}

/** Exit Settings overlay; leave held/incoming untouched. */
export function closeSettingsOverGate(host: SettingsOverGateHost): void {
  if (!host.getSettingsOverGate()) return
  host.setSettingsOverGate(false)
  host.emit()
}

/**
 * When the store gate first shows while ordinary Settings is open: overlay
 * and move the underlying route without navigationUpdatesRoute.
 */
export function adoptSettingsOverStoreGate(host: SettingsOverGateEdgeHost): void {
  if (host.getRoute() !== 'settings') return
  if (host.getSettingsOverGate()) return
  const underlying = host.getRouteBeforeSettings()
  host.setSettingsOverGate(true)
  host.setRouteDirect(underlying === 'settings' ? 'new-task' : underlying)
}

/**
 * A runtime gate without an approved Settings row clears the overlay
 * (settingsOverRuntimeGate.ts decides which gates keep it).
 */
export function clearSettingsOverGateForRuntime(
  host: SettingsOverGateEdgeHost,
): void {
  if (!host.getSettingsOverGate()) return
  host.setSettingsOverGate(false)
}

/**
 * No gate left while the overlay is open (store gate cleared, or a runtime
 * gate went ready with no store gate): link wins, else convert to ordinary
 * Settings. Returns whether a pending link should be opened by the caller.
 */
export function resolveSettingsOverGateOnStoreClear(
  host: SettingsOverGateEdgeHost,
): 'keep-overlay' | 'link-wins' | 'convert-settings' {
  if (!host.getSettingsOverGate()) return 'keep-overlay'
  const pending = host.getIncomingTaskLinkId() ?? host.getHeldTaskId()
  if (pending !== null) {
    host.setSettingsOverGate(false)
    return 'link-wins'
  }
  host.setSettingsOverGate(false)
  host.navigateToSettings()
  return 'convert-settings'
}

/** Track last non-Settings route for overlay underlying route. */
export function nextRouteBeforeSettings(
  previous: AppRoute,
  next: AppRoute,
  currentBefore: AppRoute,
): AppRoute {
  if (next !== 'settings' && next !== previous) return next
  if (previous !== 'settings' && next === 'settings') return previous
  return currentBefore
}
