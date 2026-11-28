import type { RuntimeGateLoad, TaskId } from '../model'

/** While any gate other than ready is showing, navigation and sessions stay idle. */
export function runtimeGateBlocksWork(load: RuntimeGateLoad): boolean {
  return load.kind !== 'ready'
}

export function isDeepLinkHeldGate(
  load: RuntimeGateLoad,
): load is Extract<RuntimeGateLoad, { kind: 'gate' }> & {
  readonly state: Extract<
    Extract<RuntimeGateLoad, { kind: 'gate' }>['state'],
    { kind: 'deep_link_held' }
  >
} {
  return load.kind === 'gate' && load.state.kind === 'deep_link_held'
}

/**
 * Sync held task from a deep_link_held observation when nothing is held yet.
 * Returns the held id (existing or newly synced).
 */
export function syncHeldTaskFromGate(
  load: RuntimeGateLoad,
  heldTaskId: TaskId | null,
  selectedTaskId: TaskId | null,
  holdSelection: (taskId: TaskId) => void,
): TaskId | null {
  if (!isDeepLinkHeldGate(load)) return heldTaskId
  if (heldTaskId !== null) return heldTaskId
  const held = load.state.heldTaskId
  if (selectedTaskId !== held) holdSelection(held)
  return held
}
