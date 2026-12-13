import type { RuntimeGateScreenState } from './runtimeGateState'
import {
  runtimeGateAllowsSidebarListing,
  runtimeGateBlocksWork,
} from './appSessionRuntimeGate'
import { settingsOpensOverRuntimeGate } from './settingsOverRuntimeGate'
import { storeGateShows } from './storeGate'
import type { TaskStoreScreenState } from './taskStoreState'

export type GatePolicyInput = {
  readonly runtime: RuntimeGateScreenState
  readonly store: TaskStoreScreenState
}

/** Route surfaces, creation, task links, approvals, pane actions. */
export function routeWorkBlocked(input: GatePolicyInput): boolean {
  return (
    runtimeGateBlocksWork(input.runtime) ||
    storeGateShows(input.runtime, input.store)
  )
}

/** Harness expand / Inspect — runtime gate only. */
export function settingsBlocked(input: GatePolicyInput): boolean {
  return runtimeGateBlocksWork(input.runtime)
}

/**
 * Opening Settings and choosing its section. Allowed under the runtime
 * gates that have an approved Settings row (Design `461e10c`); the panes
 * there read nothing behind the gate.
 */
export function settingsOpenBlocked(input: GatePolicyInput): boolean {
  return (
    runtimeGateBlocksWork(input.runtime) &&
    !settingsOpensOverRuntimeGate(input.runtime)
  )
}

/**
 * Sidebar Retry older and work-refresh Retry. Allowed when work is open,
 * under updating/update_failed listing, or under the store gate.
 */
export function allowsSidebarRetry(input: GatePolicyInput): boolean {
  if (!runtimeGateBlocksWork(input.runtime)) return true
  if (runtimeGateAllowsSidebarListing(input.runtime.load)) return true
  return storeGateShows(input.runtime, input.store)
}

export function runPolicySidebarRetry(
  input: GatePolicyInput,
  run: () => void,
): void {
  if (!allowsSidebarRetry(input)) return
  run()
}
