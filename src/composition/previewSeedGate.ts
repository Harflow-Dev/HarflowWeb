import type { NewTaskScenarioSeed } from '../adapters/mock'
import type { AppScreenState } from '../presentation'

/**
 * Shared runtime-gate readiness for preview seeds: ready, deep-link-held
 * when the seed opens a task link, or any confirmed gate when the seed opens
 * Settings over the runtime gate. Requires a confirmed observation since
 * start so a stale ready visual cannot apply work.
 */
export function previewSeedGateReady(
  state: AppScreenState,
  seed: Pick<NewTaskScenarioSeed, 'openTaskId' | 'applyUnderRuntimeGate'>,
): boolean {
  const gate = state.runtimeGate
  if (!gate.observationConfirmed) return false
  if (gate.load.kind === 'ready') return true
  if (seed.applyUnderRuntimeGate === true) return gate.load.kind === 'gate'
  return (
    gate.load.kind === 'gate' &&
    gate.load.state.kind === 'deep_link_held' &&
    seed.openTaskId !== undefined
  )
}
