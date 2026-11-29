import type { RuntimeGateLoad } from '../model'

export type RuntimeGateScreenState = {
  readonly load: RuntimeGateLoad
  /**
   * False from start/restart until the first observation answer. Keeps a
   * stale ready visual without opening navigation or child work.
   */
  readonly observationConfirmed: boolean
  /** True while an explicit Install / Update / Retry is in flight. */
  readonly actionInFlight: boolean
  /**
   * Retained failed/unknown action message drawn as status until the gate
   * state changes (same-state heartbeats keep it).
   */
  readonly retainedStatus: string | null
  /**
   * Unknown outcome blocks Retry until the gate state changes (same-state
   * heartbeats keep the block).
   */
  readonly unknownBlocksRetry: boolean
  /**
   * Bumped by RuntimeGateSession.recheck so an identical refusal after a
   * synchronous re-observation still gets a fresh announce key.
   */
  readonly recheckGeneration: number
}

export function initialRuntimeGateState(): RuntimeGateScreenState {
  return {
    load: { kind: 'loading' },
    observationConfirmed: false,
    actionInFlight: false,
    retainedStatus: null,
    unknownBlocksRetry: false,
    recheckGeneration: 0,
  }
}
