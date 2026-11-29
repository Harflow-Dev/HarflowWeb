import type { RuntimeGateSession } from './runtimeGateSession'
import type { RuntimeGateScreenState } from './runtimeGateState'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
} from './appSessionRuntimeGate'
import type { RuntimeGateAction } from '../model'

/** Same allow rule for Retry older and work-refresh Retry. */
export function runtimeGateAllowsSidebarRetry(
  gate: RuntimeGateScreenState,
): boolean {
  return (
    !runtimeGateBlocksWork(gate) || runtimeGateAllowsSidebarListing(gate.load)
  )
}

export function runGatedSidebarRetry(
  gate: RuntimeGateScreenState,
  run: () => void,
): void {
  if (!runtimeGateAllowsSidebarRetry(gate)) return
  run()
}

export function dispatchRuntimeGateAction(
  session: RuntimeGateSession,
  action: RuntimeGateAction | 'recheck',
): void {
  if (action === 'recheck') {
    session.recheck()
    return
  }
  session.runAction(action)
}
